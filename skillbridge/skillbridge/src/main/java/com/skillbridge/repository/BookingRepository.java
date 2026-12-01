package com.skillbridge.repository;

import com.skillbridge.entity.Booking;
import com.skillbridge.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByLearnerIdOrTeacherIdOrderBySessionDateDesc(Long learnerId, Long teacherId);

    long countByLearnerIdAndStatus(Long learnerId, BookingStatus status);
    long countByTeacherIdAndStatus(Long teacherId, BookingStatus status);
    long countByStatus(BookingStatus status);

    List<Booking> findByStatusAndReminderSentFalseAndSessionDateBetween(
            BookingStatus status, LocalDateTime from, LocalDateTime to);

    // counts ACCEPTED sessions of this user that overlap with a 1-hour slot
    @Query("select count(b) from Booking b " +
           "where (b.learner.id = :userId or b.teacher.id = :userId) " +
           "and b.status = com.skillbridge.entity.BookingStatus.ACCEPTED " +
           "and b.sessionDate > :start and b.sessionDate < :end")
    long countOverlapping(@Param("userId") Long userId,
                          @Param("start") LocalDateTime start,
                          @Param("end") LocalDateTime end);

    // NEW: same, but ignores one booking (used when rescheduling that booking)
    @Query("select count(b) from Booking b " +
           "where (b.learner.id = :userId or b.teacher.id = :userId) " +
           "and b.status = com.skillbridge.entity.BookingStatus.ACCEPTED " +
           "and b.id <> :excludeId " +
           "and b.sessionDate > :start and b.sessionDate < :end")
    long countOverlappingExcluding(@Param("userId") Long userId,
                                   @Param("start") LocalDateTime start,
                                   @Param("end") LocalDateTime end,
                                   @Param("excludeId") Long excludeId);
}