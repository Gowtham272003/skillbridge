package com.skillbridge.service;

import com.skillbridge.dto.Dtos.ChatMessageResponse;
import com.skillbridge.dto.Dtos.ConversationResponse;
import com.skillbridge.dto.Dtos.SendMessageRequest;
import com.skillbridge.entity.ChatMessage;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.ChatMessageRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Service
public class ChatService {

    private static final int HISTORY_LIMIT = 100;

    private final ChatMessageRepository messageRepository;
    private final UserService userService;
    private final ConnectionService connectionService;
    private final PresenceService presenceService;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatService(ChatMessageRepository messageRepository, UserService userService,
                       ConnectionService connectionService, PresenceService presenceService,
                       NotificationService notificationService, SimpMessagingTemplate messagingTemplate) {
        this.messageRepository = messageRepository;
        this.userService = userService;
        this.connectionService = connectionService;
        this.presenceService = presenceService;
        this.notificationService = notificationService;
        this.messagingTemplate = messagingTemplate;
    }

    /** One row per connected student, newest conversation first. */
    public List<ConversationResponse> conversations(String email) {
        User me = userService.getByEmail(email);
        List<ConversationResponse> result = new ArrayList<>();

        for (User other : connectionService.partners(me.getId())) {
            List<ChatMessage> last = messageRepository.recent(me.getId(), other.getId(), PageRequest.of(0, 1));
            String text = last.isEmpty() ? null : last.get(0).getContent();
            LocalDateTime time = last.isEmpty() ? null : last.get(0).getCreatedAt();
            long unread = messageRepository.countBySenderIdAndReceiverIdAndSeenFalse(other.getId(), me.getId());

            result.add(new ConversationResponse(other.getId(), other.getName(), other.getCollege(),
                    presenceService.isOnline(other.getId()), text, time, unread));
        }
        result.sort(Comparator.comparing(ConversationResponse::lastTime,
                Comparator.nullsLast(Comparator.<LocalDateTime>reverseOrder())));
        return result;
    }

    public List<ChatMessageResponse> history(String email, Long otherId) {
        User me = userService.getByEmail(email);
        requireConnected(me.getId(), otherId);

        List<ChatMessage> list = new ArrayList<>(
                messageRepository.recent(me.getId(), otherId, PageRequest.of(0, HISTORY_LIMIT)));
        Collections.reverse(list);
        return list.stream().map(this::toResponse).toList();
    }

    /** Saves the message, then pushes it in real time to both people over WebSocket. */
    public ChatMessageResponse send(String email, SendMessageRequest r) {
        User me = userService.getByEmail(email);
        User other = userService.getById(r.receiverId());
        requireConnected(me.getId(), other.getId());

        String text = r.content().trim();
        if (text.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Message cannot be empty");
        }

        boolean firstUnread =
                messageRepository.countBySenderIdAndReceiverIdAndSeenFalse(me.getId(), other.getId()) == 0;

        ChatMessage m = new ChatMessage();
        m.setSender(me);
        m.setReceiver(other);
        m.setContent(text);
        ChatMessageResponse dto = toResponse(messageRepository.save(m));

        messagingTemplate.convertAndSendToUser(other.getEmail(), "/queue/messages", dto);
        messagingTemplate.convertAndSendToUser(me.getEmail(), "/queue/messages", dto);

        // one bell notification per unread streak, so the bell is not flooded
        if (firstUnread) {
            notificationService.send(other, me.getName() + " sent you a message", "/chat?with=" + me.getId());
        }
        return dto;
    }

    public void markRead(String email, Long otherId) {
        User me = userService.getByEmail(email);
        List<ChatMessage> unread =
                messageRepository.findBySenderIdAndReceiverIdAndSeenFalse(otherId, me.getId());
        unread.forEach(m -> m.setSeen(true));
        messageRepository.saveAll(unread);
    }

    // ---------- helpers ----------
    private void requireConnected(Long a, Long b) {
        if (!connectionService.areConnected(a, b)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can chat only with connected students");
        }
    }

    private ChatMessageResponse toResponse(ChatMessage m) {
        return new ChatMessageResponse(m.getId(), m.getSender().getId(), m.getReceiver().getId(),
                m.getContent(), m.isSeen(), m.getCreatedAt());
    }
}