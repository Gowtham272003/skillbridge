package com.skillbridge.repository;

import com.skillbridge.entity.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    // newest first; use a Pageable to limit the rows
    @Query("select m from ChatMessage m " +
           "where (m.sender.id = :a and m.receiver.id = :b) or (m.sender.id = :b and m.receiver.id = :a) " +
           "order by m.id desc")
    List<ChatMessage> recent(@Param("a") Long a, @Param("b") Long b, Pageable pageable);

    long countBySenderIdAndReceiverIdAndSeenFalse(Long senderId, Long receiverId);

    List<ChatMessage> findBySenderIdAndReceiverIdAndSeenFalse(Long senderId, Long receiverId);
}