package com.skillbridge.service;

import com.skillbridge.dto.Dtos.BookingRequest;
import com.skillbridge.dto.Dtos.BookingResponse;
import com.skillbridge.dto.Dtos.SlotResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.BookingRepository;
import com.skillbridge.repository.SkillRepository;
import com.skillbridge.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final int SESSION_COST = 5;        // credits per session
    private static final int TEACHER_REPUTATION = 10; // points for teaching
    private static final int MAX_RESCHEDULES = 3;
    private static final int FIRST_SLOT_HOUR = 9;     // 9 AM
    private static final int LAST_SLOT_HOUR = 19;     // last slot starts 7 PM
    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("dd MMM, hh:mm a");

    private final BookingRepository bookingRepository;
    private final SkillRepository skillRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final WalletService walletService;
    private final NotificationService notificationService;
    private final EmailService emailService; // NEW EMAIL

    public BookingService(BookingRepository bookingRepository, SkillRepository skillRepository,
                          UserRepository userRepository, UserService userService,
                          WalletService walletService, NotificationService notificationService,
                          EmailService emailService) { // NEW EMAIL
        this.bookingRepository = bookingRepository;
        this.skillRepository = skillRepository;
        this.userRepository = userRepository;
        this.userService = userService;
        this.walletService = walletService;
        this.notificationService = notificationService;
        this.emailService = emailService; // NEW EMAIL
    }

    @Transactional
    public BookingResponse create(String email, BookingRequest r) {
        User learner = userService.getByEmail(email);

        Skill skill = skillRepository.findById(r.skillId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Skill not found"));

        if (skill.getType() != SkillType.OFFERED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only offered skills can be booked");
        }
        User teacher = skill.getUser();
        if (teacher.getId().equals(learner.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot book your own skill");
        }
        if (r.sessionDate().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Session date must be in the future");
        }
        if (learner.getCredits() < SESSION_COST) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient credits (need " + SESSION_COST + ")");
        }
        checkNoOverlap(learner, r.sessionDate());
        checkNoOverlap(teacher, r.sessionDate());

        Booking b = new Booking();
        b.setSessionCode("SB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        b.setLearner(learner);
        b.setTeacher(teacher);
        b.setSkillName(skill.getName());
        b.setSessionDate(r.sessionDate());
        b.setCredits(SESSION_COST);
        b.setStatus(BookingStatus.PENDING);

        Booking saved = bookingRepository.save(b);

        notificationService.send(teacher,
                learner.getName() + " requested a " + skill.getName() + " session", "/bookings");

        emailService.bookingRequested(saved); // NEW EMAIL

        return toResponse(saved);
    }

    public List<BookingResponse> myBookings(String email) {
        User user = userService.getByEmail(email);
        return bookingRepository.findByLearnerIdOrTeacherIdOrderBySessionDateDesc(user.getId(), user.getId())
                .stream().map(this::toResponse).toList();
    }

    /** Admin can see all sessions. */
    public List<BookingResponse> allBookings() {
        return bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(this::toResponse).toList();
    }

    /** Hourly slots for a teacher on one day. A slot is free if neither person is busy. */
    public List<SlotResponse> slots(String email, Long teacherId, LocalDate date, Long excludeBookingId) {
        User learner = userService.getByEmail(email);
        User teacher = userService.getById(teacherId);
        long exclude = excludeBookingId == null ? -1L : excludeBookingId;
        LocalDateTime now = LocalDateTime.now();

        List<SlotResponse> result = new ArrayList<>();
        for (int hour = FIRST_SLOT_HOUR; hour <= LAST_SLOT_HOUR; hour++) {
            LocalDateTime start = date.atTime(hour, 0);
            boolean free = start.isAfter(now)
                    && bookingRepository.countOverlappingExcluding(
                            teacher.getId(), start.minusHours(1), start.plusHours(1), exclude) == 0
                    && bookingRepository.countOverlappingExcluding(
                            learner.getId(), start.minusHours(1), start.plusHours(1), exclude) == 0;
            result.add(new SlotResponse(start, free));
        }
        return result;
    }

    /** Only the teacher can accept or reject a PENDING request. */
    @Transactional
    public BookingResponse respond(String email, Long id, boolean accept) {
        User user = userService.getByEmail(email);
        Booking b = find(id);

        if (!b.getTeacher().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the teacher can respond");
        }
        if (b.getStatus() != BookingStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking is not pending");
        }
        if (accept) {
            checkNoOverlap(b.getTeacher(), b.getSessionDate());
            checkNoOverlap(b.getLearner(), b.getSessionDate());
            b.setStatus(BookingStatus.ACCEPTED);
        } else {
            b.setStatus(BookingStatus.REJECTED);
        }
        Booking saved = bookingRepository.save(b);

        notificationService.send(b.getLearner(),
                b.getTeacher().getName() + (accept ? " accepted" : " rejected")
                        + " your " + b.getSkillName() + " session request", "/bookings");

        if (accept) emailService.sessionAccepted(saved); else emailService.sessionRejected(saved); // NEW EMAIL

        return toResponse(saved);
    }

    /** Only the learner can move a PENDING or ACCEPTED session. It goes back to PENDING. */
    @Transactional
    public BookingResponse reschedule(String email, Long id, LocalDateTime newDate) {
        User user = userService.getByEmail(email);
        Booking b = find(id);

        if (!b.getLearner().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the learner can reschedule");
        }
        if (b.getStatus() != BookingStatus.PENDING && b.getStatus() != BookingStatus.ACCEPTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This booking cannot be rescheduled");
        }
        if (newDate.isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New date must be in the future");
        }
        if (newDate.equals(b.getSessionDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose a different time");
        }
        if (b.getRescheduleCount() >= MAX_RESCHEDULES) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "You can reschedule a session only " + MAX_RESCHEDULES + " times");
        }
        checkNoOverlapExcluding(b.getLearner(), newDate, b.getId());
        checkNoOverlapExcluding(b.getTeacher(), newDate, b.getId());

        b.setSessionDate(newDate);
        b.setStatus(BookingStatus.PENDING);   // teacher must accept the new time
        b.setMeetingLink(null);
        b.setReminderSent(false);
        b.setRescheduleCount(b.getRescheduleCount() + 1);
        Booking saved = bookingRepository.save(b);

        notificationService.send(b.getTeacher(),
                b.getLearner().getName() + " asked to reschedule " + b.getSkillName()
                        + " to " + newDate.format(FORMAT), "/bookings");

        return toResponse(saved);
    }

    /** Learner or teacher can cancel a PENDING or ACCEPTED booking. */
    @Transactional
    public BookingResponse cancel(String email, Long id) {
        User user = userService.getByEmail(email);
        Booking b = find(id);
        requireParticipant(b, user);

        if (b.getStatus() != BookingStatus.PENDING && b.getStatus() != BookingStatus.ACCEPTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This booking cannot be cancelled");
        }
        b.setStatus(BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(b);

        User other = b.getLearner().getId().equals(user.getId()) ? b.getTeacher() : b.getLearner();
        notificationService.send(other,
                user.getName() + " cancelled the " + b.getSkillName() + " session", "/bookings");

        return toResponse(saved);
    }

    /** Only the teacher can set the meeting link, and only on an ACCEPTED booking. */
    @Transactional
    public BookingResponse setMeetingLink(String email, Long id, String link) {
        User user = userService.getByEmail(email);
        Booking b = find(id);

        if (!b.getTeacher().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the teacher can add the meeting link");
        }
        if (b.getStatus() != BookingStatus.ACCEPTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Link can be added only to accepted sessions");
        }
        String clean = link.trim();
        if (!clean.startsWith("https://") || clean.length() > 500) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter a valid https:// link");
        }
        b.setMeetingLink(clean);
        Booking saved = bookingRepository.save(b);

        notificationService.send(b.getLearner(),
                b.getTeacher().getName() + " added the meeting link for " + b.getSkillName(), "/bookings");

        emailService.linkUpdated(saved); // NEW EMAIL

        return toResponse(saved);
    }

    /** Learner confirms the session happened: credits move to the teacher. */
    @Transactional
    public BookingResponse complete(String email, Long id) {
        User user = userService.getByEmail(email);
        Booking b = find(id);

        if (!b.getLearner().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the learner can mark it completed");
        }
        if (b.getStatus() != BookingStatus.ACCEPTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only accepted sessions can be completed");
        }

        walletService.apply(b.getLearner(), -b.getCredits(),
                "Learned " + b.getSkillName() + " (" + b.getSessionCode() + ")");
        walletService.apply(b.getTeacher(), b.getCredits(),
                "Taught " + b.getSkillName() + " (" + b.getSessionCode() + ")");

        User teacher = b.getTeacher();
        teacher.setReputationPoints(teacher.getReputationPoints() + TEACHER_REPUTATION);
        userRepository.save(teacher);

        b.setStatus(BookingStatus.COMPLETED);
        Booking saved = bookingRepository.save(b);

        notificationService.send(teacher,
                "You earned " + b.getCredits() + " credits and " + TEACHER_REPUTATION
                        + " reputation points for teaching " + b.getSkillName(), "/wallet");
        notificationService.send(b.getLearner(),
                "Session completed. Please rate " + teacher.getName(), "/bookings");

        return toResponse(saved);
    }

    // ---------- helpers ----------
    private Booking find(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    private void requireParticipant(Booking b, User user) {
        boolean ok = b.getLearner().getId().equals(user.getId()) || b.getTeacher().getId().equals(user.getId());
        if (!ok) throw new ApiException(HttpStatus.FORBIDDEN, "You are not part of this booking");
    }

    private void checkNoOverlap(User user, LocalDateTime date) {
        long count = bookingRepository.countOverlapping(user.getId(), date.minusHours(1), date.plusHours(1));
        if (count > 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    user.getName() + " already has a session at that time");
        }
    }

    private void checkNoOverlapExcluding(User user, LocalDateTime date, Long excludeId) {
        long count = bookingRepository.countOverlappingExcluding(
                user.getId(), date.minusHours(1), date.plusHours(1), excludeId);
        if (count > 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    user.getName() + " already has a session at that time");
        }
    }

    private BookingResponse toResponse(Booking b) {
        return new BookingResponse(b.getId(), b.getSessionCode(),
                b.getLearner().getId(), b.getLearner().getName(),
                b.getTeacher().getId(), b.getTeacher().getName(),
                b.getSkillName(), b.getSessionDate(), b.getCredits(), b.getStatus(),
                b.getMeetingLink());
    }
}