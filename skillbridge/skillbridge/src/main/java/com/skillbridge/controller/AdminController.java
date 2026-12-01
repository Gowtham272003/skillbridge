package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.AdminTransactionResponse;
import com.skillbridge.dto.Dtos.BookingResponse;
import com.skillbridge.dto.Dtos.StatsResponse;
import com.skillbridge.dto.Dtos.UserResponse;
import com.skillbridge.service.AdminService;
import com.skillbridge.service.BookingService;
import com.skillbridge.service.NotificationService;
import com.skillbridge.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    // NEW: userId empty = send to all students
    public record NotifyRequest(@NotBlank @Size(max = 500) String message, Long userId) {}

    private final UserService userService;
    private final AdminService adminService;
    private final BookingService bookingService;
    private final NotificationService notificationService; // NEW

    public AdminController(UserService userService, AdminService adminService,
                           BookingService bookingService, NotificationService notificationService) {
        this.userService = userService;
        this.adminService = adminService;
        this.bookingService = bookingService;
        this.notificationService = notificationService;
    }

    @GetMapping("/users")
    public List<UserResponse> allUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/users/{id}/block")
    public UserResponse block(@PathVariable Long id) {
        return userService.setEnabled(id, false);
    }

    @PutMapping("/users/{id}/unblock")
    public UserResponse unblock(@PathVariable Long id) {
        return userService.setEnabled(id, true);
    }

    @GetMapping("/stats")
    public StatsResponse stats() {
        return adminService.stats();
    }

    @GetMapping("/bookings")
    public List<BookingResponse> bookings() {
        return bookingService.allBookings();
    }

    @GetMapping("/transactions")
    public List<AdminTransactionResponse> transactions() {
        return adminService.transactions();
    }

    // NEW: POST /api/admin/notify
    @PostMapping("/notify")
    public Map<String, Object> notifyUsers(@Valid @RequestBody NotifyRequest request) {
        if (request.userId() == null) {
            int count = notificationService.sendToAll(request.message().trim());
            return Map.of("sent", count);
        }
        notificationService.sendToUser(request.userId(), request.message().trim());
        return Map.of("sent", 1);
    }
}