package com.skillbridge.service;

import com.skillbridge.dto.Dtos.AuthResponse;
import com.skillbridge.dto.Dtos.ForgotPasswordResponse;
import com.skillbridge.dto.Dtos.LoginRequest;
import com.skillbridge.dto.Dtos.RegisterRequest;
import com.skillbridge.entity.PasswordResetToken;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.PasswordResetTokenRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    private static final int SIGNUP_BONUS = 10;
    private static final int RESET_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final WalletService walletService;
    private final PasswordResetTokenRepository tokenRepository; // NEW
    private final boolean showToken;                            // NEW

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtUtil jwtUtil,
                       WalletService walletService, PasswordResetTokenRepository tokenRepository,
                       @Value("${app.reset.show-token:true}") boolean showToken) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.walletService = walletService;
        this.tokenRepository = tokenRepository;
        this.showToken = showToken;
    }

    @Transactional
    public AuthResponse register(RegisterRequest r) {
        if (userRepository.existsByEmail(r.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
        }

        User user = new User();
        user.setName(r.name());
        user.setEmail(r.email());
        user.setPassword(passwordEncoder.encode(r.password()));
        user.setCollege(r.college());
        user.setDepartment(r.department());
        user.setAcademicYear(r.academicYear());
        user.setRole(Role.STUDENT);
        userRepository.save(user);

        walletService.apply(user, SIGNUP_BONUS, "Welcome bonus");

        return buildResponse(user);
    }

    public AuthResponse login(LoginRequest r) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(r.email(), r.password()));

        User user = userRepository.findByEmail(r.email())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return buildResponse(user);
    }

    /** Only ADMIN accounts can log in here. */
    public AuthResponse adminLogin(LoginRequest r) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(r.email(), r.password()));

        User user = userRepository.findByEmail(r.email())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account is not an admin");
        }
        return buildResponse(user);
    }

    /** NEW: creates a one-time reset token (valid 15 minutes). */
    @Transactional
    public ForgotPasswordResponse forgotPassword(String email) {
        String message = "If this email is registered, a reset link has been created.";

        Optional<User> found = userRepository.findByEmail(email.trim());
        if (found.isEmpty()) {
            return new ForgotPasswordResponse(message, null);
        }
        User user = found.get();

        // cancel older unused tokens
        List<PasswordResetToken> old = tokenRepository.findByUserIdAndUsedFalse(user.getId());
        old.forEach(t -> t.setUsed(true));
        tokenRepository.saveAll(old);

        PasswordResetToken t = new PasswordResetToken();
        t.setToken(UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", ""));
        t.setUser(user);
        t.setExpiresAt(LocalDateTime.now().plusMinutes(RESET_MINUTES));
        tokenRepository.save(t);

        if (showToken) {
            System.out.println("PASSWORD RESET for " + user.getEmail() + ": /reset-password?token=" + t.getToken());
            return new ForgotPasswordResponse(message, t.getToken());
        }
        // production: send t.getToken() by email here
        return new ForgotPasswordResponse(message, null);
    }

    /** NEW: sets a new password if the token is valid, unused and not expired. */
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken t = tokenRepository.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link"));

        if (t.isUsed() || t.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link");
        }

        User user = t.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        t.setUsed(true);
        tokenRepository.save(t);
    }

    private AuthResponse buildResponse(User user) {
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }
}