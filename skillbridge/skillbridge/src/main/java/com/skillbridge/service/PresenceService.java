package com.skillbridge.service;

import com.skillbridge.dto.Dtos.PresenceEvent;
import com.skillbridge.repository.UserRepository;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** A user is "online" while they have at least one open WebSocket session. */
@Component
public class PresenceService {

    private final Map<String, Long> sessions = new ConcurrentHashMap<>(); // sessionId -> userId
    private final UserRepository userRepository;
    private final SimpMessagingTemplate template;

    public PresenceService(UserRepository userRepository, SimpMessagingTemplate template) {
        this.userRepository = userRepository;
        this.template = template;
    }

    public boolean isOnline(Long userId) {
        return sessions.containsValue(userId);
    }

    @EventListener
    public void onConnected(SessionConnectedEvent event) {
        Principal principal = event.getUser();
        if (principal == null) return;
        String sessionId = StompHeaderAccessor.wrap(event.getMessage()).getSessionId();

        userRepository.findByEmail(principal.getName()).ifPresent(u -> {
            boolean wasOnline = isOnline(u.getId());
            sessions.put(sessionId, u.getId());
            if (!wasOnline) broadcast(u.getId(), true);
        });
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        Long userId = sessions.remove(event.getSessionId());
        if (userId != null && !isOnline(userId)) broadcast(userId, false);
    }

    private void broadcast(Long userId, boolean online) {
        template.convertAndSend("/topic/presence", new PresenceEvent(userId, online));
    }
}