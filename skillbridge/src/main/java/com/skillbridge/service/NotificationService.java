package com.skillbridge.service;

import com.skillbridge.dto.Dtos.NotificationResponse;
import com.skillbridge.entity.Notification;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.NotificationRepository;
import com.skillbridge.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;
    private final UserService userService;
    private final UserRepository userRepository; // NEW

    public NotificationService(NotificationRepository repository, UserService userService,
                               UserRepository userRepository) {
        this.repository = repository;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    /** Used by other services to create a notification for a user. */
    public void send(User user, String message, String link) {
        repository.save(new Notification(user, message, link));
    }

    /** NEW: admin sends a message to one student. */
    public void sendToUser(Long userId, String message) {
        send(userService.getById(userId), message, null);
    }

    /** NEW: admin sends a message to every active student. Returns how many got it. */
    @Transactional
    public int sendToAll(String message) {
        List<User> students = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT && u.isEnabled())
                .toList();
        students.forEach(u -> send(u, message, null));
        return students.size();
    }

    public List<NotificationResponse> list(String email) {
        User user = userService.getByEmail(email);
        return repository.findTop30ByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(n -> new NotificationResponse(n.getId(), n.getMessage(), n.getLink(),
                        n.isSeen(), n.getCreatedAt()))
                .toList();
    }

    public long unreadCount(String email) {
        User user = userService.getByEmail(email);
        return repository.countByUserIdAndSeenFalse(user.getId());
    }

    @Transactional
    public void markAllRead(String email) {
        User user = userService.getByEmail(email);
        List<Notification> unread = repository.findByUserIdAndSeenFalse(user.getId());
        unread.forEach(n -> n.setSeen(true));
        repository.saveAll(unread);
    }

    public void markRead(String email, Long id) {
        Notification n = repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!n.getUser().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your notification");
        }
        n.setSeen(true);
        repository.save(n);
    }
}