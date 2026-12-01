package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.AuthResponse;
import com.skillbridge.dto.Dtos.ForgotPasswordRequest;
import com.skillbridge.dto.Dtos.ForgotPasswordResponse;
import com.skillbridge.dto.Dtos.LoginRequest;
import com.skillbridge.dto.Dtos.RegisterRequest;
import com.skillbridge.dto.Dtos.ResetPasswordRequest;
import com.skillbridge.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/admin-login")
    public AuthResponse adminLogin(@Valid @RequestBody LoginRequest request) {
        return authService.adminLogin(request);
    }

    // NEW
    @PostMapping("/forgot-password")
    public ForgotPasswordResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.forgotPassword(request.email());
    }

    // NEW
    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.token(), request.newPassword());
        return Map.of("message", "Password changed. You can log in now.");
    }
}