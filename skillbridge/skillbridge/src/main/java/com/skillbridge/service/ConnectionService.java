package com.skillbridge.service;

import com.skillbridge.dto.Dtos.ConnectionResponse;
import com.skillbridge.dto.Dtos.ConnectionStatusResponse;
import com.skillbridge.entity.ConnectionRequest;
import com.skillbridge.entity.ConnectionStatus;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.ConnectionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ConnectionService {

    private final ConnectionRepository repository;
    private final UserService userService;
    private final NotificationService notificationService;

    public ConnectionService(ConnectionRepository repository, UserService userService,
                             NotificationService notificationService) {
        this.repository = repository;
        this.userService = userService;
        this.notificationService = notificationService;
    }

    @Transactional
    public ConnectionResponse send(String email, Long receiverId) {
        User me = userService.getByEmail(email);
        if (me.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only students can connect");
        }
        if (me.getId().equals(receiverId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot connect with yourself");
        }
        User other = userService.getById(receiverId);
        if (other.getRole() != Role.STUDENT || !other.isEnabled()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This student is not available");
        }

        Optional<ConnectionRequest> existing = repository.findBetween(me.getId(), other.getId());
        ConnectionRequest c;
        if (existing.isPresent()) {
            c = existing.get();
            if (c.getStatus() == ConnectionStatus.ACCEPTED) {
                throw new ApiException(HttpStatus.CONFLICT, "You are already connected");
            }
            if (c.getStatus() == ConnectionStatus.PENDING) {
                if (c.getSender().getId().equals(me.getId())) {
                    throw new ApiException(HttpStatus.CONFLICT, "Request already sent");
                }
                throw new ApiException(HttpStatus.CONFLICT,
                        "This student already sent you a request. Accept it from Connections.");
            }
            // REJECTED earlier: a new request is allowed
        } else {
            c = new ConnectionRequest();
        }
        c.setSender(me);
        c.setReceiver(other);
        c.setStatus(ConnectionStatus.PENDING);
        c.setCreatedAt(LocalDateTime.now());
        ConnectionRequest saved = repository.save(c);

        notificationService.send(other, me.getName() + " sent you a connection request", "/connections");
        return toResponse(saved, me);
    }

    @Transactional
    public ConnectionResponse respond(String email, Long id, boolean accept) {
        User me = userService.getByEmail(email);
        ConnectionRequest c = find(id);

        if (!c.getReceiver().getId().equals(me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the receiver can respond");
        }
        if (c.getStatus() != ConnectionStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Request is not pending");
        }
        c.setStatus(accept ? ConnectionStatus.ACCEPTED : ConnectionStatus.REJECTED);
        ConnectionRequest saved = repository.save(c);

        notificationService.send(c.getSender(),
                me.getName() + (accept ? " accepted" : " declined") + " your connection request",
                accept ? "/chat?with=" + me.getId() : "/connections");
        return toResponse(saved, me);
    }

    /** Cancel your own pending request, or remove an existing connection. */
    @Transactional
    public void remove(String email, Long id) {
        User me = userService.getByEmail(email);
        ConnectionRequest c = find(id);
        boolean participant = c.getSender().getId().equals(me.getId())
                || c.getReceiver().getId().equals(me.getId());
        if (!participant) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your connection");
        }
        repository.delete(c);
    }

    public List<ConnectionResponse> list(String email) {
        User me = userService.getByEmail(email);
        return repository.findAllFor(me.getId()).stream()
                .filter(c -> c.getStatus() == ConnectionStatus.PENDING
                        || c.getStatus() == ConnectionStatus.ACCEPTED)
                .map(c -> toResponse(c, me))
                .toList();
    }

    public ConnectionStatusResponse status(String email, Long otherId) {
        User me = userService.getByEmail(email);
        Optional<ConnectionRequest> found = repository.findBetween(me.getId(), otherId);
        if (found.isEmpty() || found.get().getStatus() == ConnectionStatus.REJECTED) {
            return new ConnectionStatusResponse("NONE", null);
        }
        ConnectionRequest c = found.get();
        if (c.getStatus() == ConnectionStatus.ACCEPTED) {
            return new ConnectionStatusResponse("CONNECTED", c.getId());
        }
        boolean sentByMe = c.getSender().getId().equals(me.getId());
        return new ConnectionStatusResponse(sentByMe ? "SENT" : "RECEIVED", c.getId());
    }

    // ----- used by ChatService -----
    public boolean areConnected(Long a, Long b) {
        return repository.findBetween(a, b)
                .map(c -> c.getStatus() == ConnectionStatus.ACCEPTED).orElse(false);
    }

    public List<User> partners(Long userId) {
        return repository.findAllFor(userId).stream()
                .filter(c -> c.getStatus() == ConnectionStatus.ACCEPTED)
                .map(c -> c.getSender().getId().equals(userId) ? c.getReceiver() : c.getSender())
                .toList();
    }

    // ----- helpers -----
    private ConnectionRequest find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found"));
    }

    private ConnectionResponse toResponse(ConnectionRequest c, User me) {
        boolean incoming = c.getReceiver().getId().equals(me.getId());
        User other = incoming ? c.getSender() : c.getReceiver();
        return new ConnectionResponse(c.getId(), c.getStatus().name(), other.getId(),
                other.getName(), other.getCollege(), other.getDepartment(), incoming);
    }
}