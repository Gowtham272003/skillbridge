package com.skillbridge.dto;

import com.skillbridge.entity.BookingStatus;
import com.skillbridge.entity.Level;
import com.skillbridge.entity.SkillType;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class Dtos {

    // ---------- Auth ----------
    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password,
            String college,
            String department,
            String academicYear) {}

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {}

    public record AuthResponse(String token, Long userId, String name, String email, String role) {}

    // ---------- User ----------
    public record ProfileUpdateRequest(
            @NotBlank String name,
            String college,
            String department,
            String academicYear,
            String bio,
            String github,
            String linkedin) {}

    public record UserResponse(
            Long id, String name, String email, String college, String department,
            String academicYear, String bio, String github, String linkedin,
            String role, Integer credits, int reputationPoints, Double averageRating,
            boolean enabled) {}

    // ---------- Skill ----------
    public record SkillRequest(
            @NotBlank String name,
            @NotBlank String category,
            @NotNull Level level,
            String description,
            @NotNull SkillType type) {}

    public record SkillResponse(
            Long id, String name, String category, Level level, String description,
            SkillType type, Long userId, String userName) {}

    // ---------- Match (CHANGED: availability fields at the end) ----------
    public record MatchResponse(
            Long userId, String name, String college, String department,
            List<String> canTeachYou, List<String> wantsToLearnFromYou,
            int score, Double averageRating,
            List<String> commonDays, int availabilityScore) {}

    // ---------- Booking ----------
    public record BookingRequest(@NotNull Long skillId, @NotNull LocalDateTime sessionDate) {}

    public record BookingResponse(
            Long id, String sessionCode, Long learnerId, String learnerName,
            Long teacherId, String teacherName, String skillName,
            LocalDateTime sessionDate, int credits, BookingStatus status,
            String meetingLink) {}

    public record MeetingLinkRequest(@NotBlank String link) {}

    // ---------- Review ----------
    public record ReviewRequest(
            @NotNull Long bookingId,
            @Min(1) @Max(5) int rating,
            String comment) {}

    public record ReviewResponse(
            Long id, Long bookingId, String reviewerName, int rating,
            String comment, LocalDateTime createdAt) {}

    // ---------- Wallet ----------
    public record TransactionResponse(Long id, int amount, String description, LocalDateTime createdAt) {}

    public record WalletResponse(int balance, List<TransactionResponse> transactions) {}

    // ---------- Notification ----------
    public record NotificationResponse(
            Long id, String message, String link, boolean seen, LocalDateTime createdAt) {}

    public record UnreadCountResponse(long count) {}

    // ---------- Learning progress ----------
    public record GoalRequest(@NotBlank String title, String skillName, LocalDate targetDate) {}

    public record MilestoneRequest(@NotBlank String title) {}

    public record MilestoneResponse(Long id, String title, boolean completed) {}

    public record GoalResponse(
            Long id, String title, String skillName, LocalDate targetDate,
            int progress, boolean rewarded, List<MilestoneResponse> milestones) {}

    public record ProgressSummary(
            long sessionsLearned, long sessionsTaught, long hoursLearned, long hoursTaught) {}

    // ---------- Admin ----------
    public record StatsResponse(
            long totalStudents, long blockedStudents, long totalSkills,
            long totalBookings, long pendingBookings, long acceptedBookings, long completedBookings,
            long totalReviews, long creditsInCirculation, long totalTransactions) {}

    public record AdminTransactionResponse(
            Long id, Long userId, String userName, int amount,
            String description, LocalDateTime createdAt) {}

    // ---------- Reschedule, slots, password reset ----------
    public record RescheduleRequest(@NotNull LocalDateTime newDate) {}

    public record SlotResponse(LocalDateTime start, boolean available) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ForgotPasswordResponse(String message, String resetToken) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String newPassword) {}

    // ---------- Availability (NEW) ----------
    public record AvailabilityDto(List<String> days, Integer fromHour, Integer toHour) {}

    // ---------- Connections (NEW) ----------
    public record ConnectRequest(@NotNull Long receiverId) {}

    public record ConnectionResponse(
            Long id, String status, Long userId, String name, String college,
            String department, boolean incoming) {}

    public record ConnectionStatusResponse(String status, Long connectionId) {}

    // ---------- Chat (NEW) ----------
    public record SendMessageRequest(
            @NotNull Long receiverId,
            @NotBlank @Size(max = 1000, message = "Message is too long") String content) {}

    public record ChatMessageResponse(
            Long id, Long senderId, Long receiverId, String content,
            boolean seen, LocalDateTime createdAt) {}

    public record ConversationResponse(
            Long userId, String name, String college, boolean online,
            String lastMessage, LocalDateTime lastTime, long unread) {}

    public record PresenceEvent(Long userId, boolean online) {}
}