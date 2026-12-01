package com.skillbridge.service;

import com.skillbridge.dto.Dtos.AvailabilityDto;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class AvailabilityService {

    private static final List<String> DAYS = List.of("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN");

    private final UserService userService;
    private final UserRepository userRepository;

    public AvailabilityService(UserService userService, UserRepository userRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
    }

    public AvailabilityDto get(String email) {
        return toDto(userService.getByEmail(email));
    }

    public AvailabilityDto save(String email, AvailabilityDto r) {
        User u = userService.getByEmail(email);

        List<String> chosen = r.days() == null ? List.of()
                : r.days().stream().map(d -> d.trim().toUpperCase()).distinct().toList();
        for (String d : chosen) {
            if (!DAYS.contains(d)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid day: " + d);
            }
        }

        if (chosen.isEmpty()) {            // clear availability
            u.setAvailableDays(null);
            u.setAvailableFrom(null);
            u.setAvailableTo(null);
        } else {
            Integer from = r.fromHour(), to = r.toHour();
            if (from == null || to == null || from < 0 || to > 24 || from >= to) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a valid time range");
            }
            u.setAvailableDays(String.join(",", DAYS.stream().filter(chosen::contains).toList()));
            u.setAvailableFrom(from);
            u.setAvailableTo(to);
        }
        return toDto(userRepository.save(u));
    }

    private AvailabilityDto toDto(User u) {
        List<String> days = (u.getAvailableDays() == null || u.getAvailableDays().isBlank())
                ? List.of() : Arrays.asList(u.getAvailableDays().split(","));
        return new AvailabilityDto(days, u.getAvailableFrom(), u.getAvailableTo());
    }
}