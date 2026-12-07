package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.ProfileUpdateRequest;
import com.skillbridge.dto.Dtos.UserResponse;
import com.skillbridge.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserResponse me(Authentication auth) {
        return userService.getMyProfile(auth.getName());
    }

    @PutMapping("/me")
    public UserResponse update(Authentication auth, @Valid @RequestBody ProfileUpdateRequest request) {
        return userService.updateProfile(auth.getName(), request);
    }

    @GetMapping("/leaderboard")
    public List<UserResponse> leaderboard() {
        return userService.leaderboard();
    }

    // NEW: GET /api/users/search?name=ra&college=JNTU&department=CSE&skill=java&minRating=4
    @GetMapping("/search")
    public List<UserResponse> search(@RequestParam(required = false) String name,
                                     @RequestParam(required = false) String college,
                                     @RequestParam(required = false) String department,
                                     @RequestParam(required = false) String skill,
                                     @RequestParam(required = false) Double minRating) {
        return userService.search(name, college, department, skill, minRating);
    }

    @GetMapping("/{id}")
    public UserResponse profile(@PathVariable Long id) {
        return userService.getPublicProfile(id);
    }
}