package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.*;
import com.skillbridge.service.ProgressService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/summary")
    public ProgressSummary summary(Authentication auth) {
        return progressService.summary(auth.getName());
    }

    @GetMapping("/goals")
    public List<GoalResponse> goals(Authentication auth) {
        return progressService.myGoals(auth.getName());
    }

    @PostMapping("/goals")
    public GoalResponse addGoal(Authentication auth, @Valid @RequestBody GoalRequest request) {
        return progressService.addGoal(auth.getName(), request);
    }

    @DeleteMapping("/goals/{id}")
    public void deleteGoal(Authentication auth, @PathVariable Long id) {
        progressService.deleteGoal(auth.getName(), id);
    }

    @PostMapping("/goals/{id}/milestones")
    public GoalResponse addMilestone(Authentication auth, @PathVariable Long id,
                                     @Valid @RequestBody MilestoneRequest request) {
        return progressService.addMilestone(auth.getName(), id, request);
    }

    @PutMapping("/milestones/{id}/toggle")
    public GoalResponse toggle(Authentication auth, @PathVariable Long id) {
        return progressService.toggleMilestone(auth.getName(), id);
    }

    @DeleteMapping("/milestones/{id}")
    public GoalResponse deleteMilestone(Authentication auth, @PathVariable Long id) {
        return progressService.deleteMilestone(auth.getName(), id);
    }
}