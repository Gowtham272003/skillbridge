package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.ReviewRequest;
import com.skillbridge.dto.Dtos.ReviewResponse;
import com.skillbridge.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ReviewResponse create(Authentication auth, @Valid @RequestBody ReviewRequest request) {
        return reviewService.create(auth.getName(), request);
    }

    @GetMapping("/user/{userId}")
    public List<ReviewResponse> forUser(@PathVariable Long userId) {
        return reviewService.forUser(userId);
    }
}