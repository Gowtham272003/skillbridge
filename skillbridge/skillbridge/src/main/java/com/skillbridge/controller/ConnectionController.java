package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.ConnectRequest;
import com.skillbridge.dto.Dtos.ConnectionResponse;
import com.skillbridge.dto.Dtos.ConnectionStatusResponse;
import com.skillbridge.service.ConnectionService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionService connectionService;

    public ConnectionController(ConnectionService connectionService) {
        this.connectionService = connectionService;
    }

    @GetMapping
    public List<ConnectionResponse> list(Authentication auth) {
        return connectionService.list(auth.getName());
    }

    @GetMapping("/status/{userId}")
    public ConnectionStatusResponse status(Authentication auth, @PathVariable Long userId) {
        return connectionService.status(auth.getName(), userId);
    }

    @PostMapping
    public ConnectionResponse send(Authentication auth, @Valid @RequestBody ConnectRequest request) {
        return connectionService.send(auth.getName(), request.receiverId());
    }

    @PutMapping("/{id}/accept")
    public ConnectionResponse accept(Authentication auth, @PathVariable Long id) {
        return connectionService.respond(auth.getName(), id, true);
    }

    @PutMapping("/{id}/reject")
    public ConnectionResponse reject(Authentication auth, @PathVariable Long id) {
        return connectionService.respond(auth.getName(), id, false);
    }

    @DeleteMapping("/{id}")
    public void remove(Authentication auth, @PathVariable Long id) {
        connectionService.remove(auth.getName(), id);
    }
}