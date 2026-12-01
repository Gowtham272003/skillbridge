package com.skillbridge.service;

import com.skillbridge.dto.Dtos.ProfileUpdateRequest;
import com.skillbridge.dto.Dtos.UserResponse;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.ReviewRepository;
import com.skillbridge.repository.SkillRepository;
import com.skillbridge.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final SkillRepository skillRepository; // NEW

    public UserService(UserRepository userRepository, ReviewRepository reviewRepository,
                       SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.reviewRepository = reviewRepository;
        this.skillRepository = skillRepository;
    }

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    /** self = true shows email and credits; other people's profiles hide them (privacy). */
    public UserResponse toResponse(User u, boolean self) {
        return new UserResponse(
                u.getId(), u.getName(),
                self ? u.getEmail() : null,
                u.getCollege(), u.getDepartment(), u.getAcademicYear(),
                u.getBio(), u.getGithub(), u.getLinkedin(),
                u.getRole().name(),
                self ? Integer.valueOf(u.getCredits()) : null,
                u.getReputationPoints(),
                reviewRepository.averageRating(u.getId()),
                u.isEnabled());
    }

    public UserResponse getMyProfile(String email) {
        return toResponse(getByEmail(email), true);
    }

    public UserResponse getPublicProfile(Long id) {
        return toResponse(getById(id), false);
    }

    public UserResponse updateProfile(String email, ProfileUpdateRequest r) {
        User u = getByEmail(email);
        u.setName(r.name());
        u.setCollege(r.college());
        u.setDepartment(r.department());
        u.setAcademicYear(r.academicYear());
        u.setBio(r.bio());
        u.setGithub(r.github());
        u.setLinkedin(r.linkedin());
        return toResponse(userRepository.save(u), true);
    }

    public List<UserResponse> leaderboard() {
        return userRepository.findTop10ByRoleOrderByReputationPointsDesc(Role.STUDENT).stream()
                .map(u -> toResponse(u, false)).toList();
    }

    /** NEW: search students by name, college, department, skill and minimum rating. */
    public List<UserResponse> search(String name, String college, String department,
                                     String skill, Double minRating) {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT && u.isEnabled())
                .filter(u -> contains(u.getName(), name))
                .filter(u -> contains(u.getCollege(), college))
                .filter(u -> contains(u.getDepartment(), department))
                .filter(u -> skill == null || skill.isBlank()
                        || skillRepository.findByUserId(u.getId()).stream()
                                .anyMatch(s -> s.getName().toLowerCase().contains(skill.toLowerCase())))
                .map(u -> toResponse(u, false))
                .filter(r -> minRating == null
                        || (r.averageRating() != null && r.averageRating() >= minRating))
                .toList();
    }

    private boolean contains(String value, String query) {
        return query == null || query.isBlank()
                || (value != null && value.toLowerCase().contains(query.toLowerCase()));
    }

    // ----- admin -----
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(u -> toResponse(u, true)).toList();
    }

    public UserResponse setEnabled(Long id, boolean enabled) {
        User u = getById(id);
        if (u.getRole() == Role.ADMIN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot block an admin");
        }
        u.setEnabled(enabled);
        return toResponse(userRepository.save(u), true);
    }
}