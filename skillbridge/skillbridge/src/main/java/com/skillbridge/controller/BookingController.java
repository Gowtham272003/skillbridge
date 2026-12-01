package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.BookingRequest;
import com.skillbridge.dto.Dtos.BookingResponse;
import com.skillbridge.dto.Dtos.MeetingLinkRequest;
import com.skillbridge.dto.Dtos.RescheduleRequest;
import com.skillbridge.dto.Dtos.SlotResponse;
import com.skillbridge.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public BookingResponse create(Authentication auth, @Valid @RequestBody BookingRequest request) {
        return bookingService.create(auth.getName(), request);
    }

    @GetMapping
    public List<BookingResponse> mine(Authentication auth) {
        return bookingService.myBookings(auth.getName());
    }

    // NEW: GET /api/bookings/slots?teacherId=2&date=2026-12-10&excludeBookingId=5
    @GetMapping("/slots")
    public List<SlotResponse> slots(Authentication auth,
                                    @RequestParam Long teacherId,
                                    @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                                    @RequestParam(required = false) Long excludeBookingId) {
        return bookingService.slots(auth.getName(), teacherId, date, excludeBookingId);
    }

    @PutMapping("/{id}/accept")
    public BookingResponse accept(Authentication auth, @PathVariable Long id) {
        return bookingService.respond(auth.getName(), id, true);
    }

    @PutMapping("/{id}/reject")
    public BookingResponse reject(Authentication auth, @PathVariable Long id) {
        return bookingService.respond(auth.getName(), id, false);
    }

    // NEW
    @PutMapping("/{id}/reschedule")
    public BookingResponse reschedule(Authentication auth, @PathVariable Long id,
                                      @Valid @RequestBody RescheduleRequest request) {
        return bookingService.reschedule(auth.getName(), id, request.newDate());
    }

    @PutMapping("/{id}/cancel")
    public BookingResponse cancel(Authentication auth, @PathVariable Long id) {
        return bookingService.cancel(auth.getName(), id);
    }

    @PutMapping("/{id}/link")
    public BookingResponse setLink(Authentication auth, @PathVariable Long id,
                                   @Valid @RequestBody MeetingLinkRequest request) {
        return bookingService.setMeetingLink(auth.getName(), id, request.link());
    }

    @PutMapping("/{id}/complete")
    public BookingResponse complete(Authentication auth, @PathVariable Long id) {
        return bookingService.complete(auth.getName(), id);
    }
}