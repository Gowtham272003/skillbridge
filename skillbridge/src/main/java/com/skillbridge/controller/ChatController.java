package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.ChatMessageResponse;
import com.skillbridge.dto.Dtos.ConversationResponse;
import com.skillbridge.dto.Dtos.SendMessageRequest;
import com.skillbridge.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/conversations")
    public List<ConversationResponse> conversations(Authentication auth) {
        return chatService.conversations(auth.getName());
    }

    @GetMapping("/{userId}/messages")
    public List<ChatMessageResponse> history(Authentication auth, @PathVariable Long userId) {
        return chatService.history(auth.getName(), userId);
    }

    @PostMapping("/send")
    public ChatMessageResponse send(Authentication auth, @Valid @RequestBody SendMessageRequest request) {
        return chatService.send(auth.getName(), request);
    }

    @PutMapping("/{userId}/read")
    public void read(Authentication auth, @PathVariable Long userId) {
        chatService.markRead(auth.getName(), userId);
    }
}