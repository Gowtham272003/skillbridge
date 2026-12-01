package com.skillbridge.service;

import com.skillbridge.dto.Dtos.AdminTransactionResponse;
import com.skillbridge.dto.Dtos.StatsResponse;
import com.skillbridge.entity.BookingStatus;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.repository.BookingRepository;
import com.skillbridge.repository.ReviewRepository;
import com.skillbridge.repository.SkillRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.repository.WalletTransactionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final WalletTransactionRepository transactionRepository;

    public AdminService(UserRepository userRepository, SkillRepository skillRepository,
                        BookingRepository bookingRepository, ReviewRepository reviewRepository,
                        WalletTransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.transactionRepository = transactionRepository;
    }

    public StatsResponse stats() {
        List<User> students = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT).toList();

        long blocked = students.stream().filter(u -> !u.isEnabled()).count();
        long credits = students.stream().mapToLong(User::getCredits).sum();

        return new StatsResponse(
                students.size(), blocked, skillRepository.count(),
                bookingRepository.count(),
                bookingRepository.countByStatus(BookingStatus.PENDING),
                bookingRepository.countByStatus(BookingStatus.ACCEPTED),
                bookingRepository.countByStatus(BookingStatus.COMPLETED),
                reviewRepository.count(), credits, transactionRepository.count());
    }

    public List<AdminTransactionResponse> transactions() {
        return transactionRepository.findTop200ByOrderByCreatedAtDesc().stream()
                .map(t -> new AdminTransactionResponse(t.getId(), t.getUser().getId(),
                        t.getUser().getName(), t.getAmount(), t.getDescription(), t.getCreatedAt()))
                .toList();
    }
}