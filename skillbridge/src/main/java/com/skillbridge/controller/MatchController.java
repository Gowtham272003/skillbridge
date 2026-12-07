package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.MatchResponse;
import com.skillbridge.service.MatchService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping
    public List<MatchResponse> matches(Authentication auth) {
        return matchService.findMatches(auth.getName());
    }
}