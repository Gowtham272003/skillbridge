package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.AvailabilityDto;
import com.skillbridge.service.AvailabilityService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/availability")
public class AvailabilityController {

    private final AvailabilityService availabilityService;

    public AvailabilityController(AvailabilityService availabilityService) {
        this.availabilityService = availabilityService;
    }

    @GetMapping("/me")
    public AvailabilityDto get(Authentication auth) {
        return availabilityService.get(auth.getName());
    }

    @PutMapping("/me")
    public AvailabilityDto save(Authentication auth, @RequestBody AvailabilityDto request) {
        return availabilityService.save(auth.getName(), request);
    }
}