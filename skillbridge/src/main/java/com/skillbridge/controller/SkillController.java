package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.SkillRequest;
import com.skillbridge.dto.Dtos.SkillResponse;
import com.skillbridge.entity.Level;
import com.skillbridge.entity.SkillType;
import com.skillbridge.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    // GET /api/skills?type=OFFERED&category=Programming&level=BEGINNER&keyword=java
    @GetMapping
    public List<SkillResponse> search(@RequestParam(required = false) SkillType type,
                                      @RequestParam(required = false) String category,
                                      @RequestParam(required = false) Level level,
                                      @RequestParam(required = false) String keyword) {
        return skillService.search(type, category, level, keyword);
    }

    @GetMapping("/me")
    public List<SkillResponse> mine(Authentication auth) {
        return skillService.mySkills(auth.getName());
    }

    @GetMapping("/user/{userId}")
    public List<SkillResponse> ofUser(@PathVariable Long userId) {
        return skillService.forUser(userId);
    }

    @PostMapping
    public SkillResponse add(Authentication auth, @Valid @RequestBody SkillRequest request) {
        return skillService.add(auth.getName(), request);
    }

    @PutMapping("/{id}")
    public SkillResponse update(Authentication auth, @PathVariable Long id,
                                @Valid @RequestBody SkillRequest request) {
        return skillService.update(auth.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(Authentication auth, @PathVariable Long id) {
        skillService.delete(auth.getName(), id);
    }
}