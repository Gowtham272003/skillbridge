package com.skillbridge.repository;

import com.skillbridge.entity.ConnectionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends JpaRepository<ConnectionRequest, Long> {

    @Query("select c from ConnectionRequest c " +
           "where (c.sender.id = :a and c.receiver.id = :b) or (c.sender.id = :b and c.receiver.id = :a)")
    Optional<ConnectionRequest> findBetween(@Param("a") Long a, @Param("b") Long b);

    @Query("select c from ConnectionRequest c where c.sender.id = :id or c.receiver.id = :id")
    List<ConnectionRequest> findAllFor(@Param("id") Long id);
}