package com.skillbridge.service;

import com.skillbridge.dto.Dtos.ReviewRequest;
import com.skillbridge.dto.Dtos.ReviewResponse;
import com.skillbridge.entity.Booking;
import com.skillbridge.entity.BookingStatus;
import com.skillbridge.entity.Review;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.BookingRepository;
import com.skillbridge.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserService userService;
    private final NotificationService notificationService; // NEW

    public ReviewService(ReviewRepository reviewRepository, BookingRepository bookingRepository,
                         UserService userService, NotificationService notificationService) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.userService = userService;
        this.notificationService = notificationService;
    }

    public ReviewResponse create(String email, ReviewRequest r) {
        User reviewer = userService.getByEmail(email);

        Booking booking = bookingRepository.findById(r.bookingId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));

        boolean isLearner = booking.getLearner().getId().equals(reviewer.getId());
        boolean isTeacher = booking.getTeacher().getId().equals(reviewer.getId());

        if (!isLearner && !isTeacher) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You did not take part in this session");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You can only review completed sessions");
        }
        if (reviewRepository.existsByBookingIdAndReviewerId(booking.getId(), reviewer.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "You already reviewed this session");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setReviewer(reviewer);
        review.setReviewee(isLearner ? booking.getTeacher() : booking.getLearner());
        review.setRating(r.rating());
        review.setComment(r.comment());

        Review saved = reviewRepository.save(review);

        notificationService.send(review.getReviewee(),                               // NEW
                reviewer.getName() + " gave you " + r.rating() + " star(s)", "/profile");

        return toResponse(saved);
    }

    public List<ReviewResponse> forUser(Long userId) {
        return reviewRepository.findByRevieweeIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    private ReviewResponse toResponse(Review r) {
        return new ReviewResponse(r.getId(), r.getBooking().getId(), r.getReviewer().getName(),
                r.getRating(), r.getComment(), r.getCreatedAt());
    }
}