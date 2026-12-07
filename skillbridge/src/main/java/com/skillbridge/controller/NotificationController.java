package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.NotificationResponse;
import com.skillbridge.dto.Dtos.UnreadCountResponse;
import com.skillbridge.service.NotificationService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> list(Authentication auth) {
        return notificationService.list(auth.getName());
    }

    @GetMapping("/unread-count")
    public UnreadCountResponse unreadCount(Authentication auth) {
        return new UnreadCountResponse(notificationService.unreadCount(auth.getName()));
    }

    @PutMapping("/read-all")
    public void readAll(Authentication auth) {
        notificationService.markAllRead(auth.getName());
    }

    @PutMapping("/{id}/read")
    public void read(Authentication auth, @PathVariable Long id) {
        notificationService.markRead(auth.getName(), id);
    }
}