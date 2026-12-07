package com.skillbridge.service;

import com.skillbridge.entity.Booking;
import com.skillbridge.entity.BookingStatus;
import com.skillbridge.repository.BookingRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReminderService {

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd MMM, hh:mm a");

    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public ReminderService(BookingRepository bookingRepository, NotificationService notificationService,
                           EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void sendReminders() {
        LocalDateTime now = LocalDateTime.now();
        List<Booking> due = bookingRepository.findByStatusAndReminderSentFalseAndSessionDateBetween(
                BookingStatus.ACCEPTED, now, now.plusHours(24));

        for (Booking b : due) {
            String when = b.getSessionDate().format(FORMAT);
            notificationService.send(b.getLearner(),
                    "Upcoming session: " + b.getSkillName() + " with " + b.getTeacher().getName() + " on " + when,
                    "/bookings");
            notificationService.send(b.getTeacher(),
                    "Upcoming session: " + b.getSkillName() + " with " + b.getLearner().getName() + " on " + when,
                    "/bookings");
            emailService.sessionReminder(b);   // NEW: email with the join link
            b.setReminderSent(true);
        }
        bookingRepository.saveAll(due);
    }
}