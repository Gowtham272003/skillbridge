package com.skillbridge.service;

import com.skillbridge.dto.Dtos.*;
import com.skillbridge.entity.BookingStatus;
import com.skillbridge.entity.LearningGoal;
import com.skillbridge.entity.Milestone;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.BookingRepository;
import com.skillbridge.repository.LearningGoalRepository;
import com.skillbridge.repository.MilestoneRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProgressService {

    private static final int GOAL_BONUS = 3;             // bonus credits for finishing a goal
    private static final int MIN_MILESTONES_FOR_BONUS = 3;
    private static final int MAX_REWARDED_GOALS = 5;     // stops credit farming

    private final LearningGoalRepository goalRepository;
    private final MilestoneRepository milestoneRepository;
    private final BookingRepository bookingRepository;
    private final UserService userService;
    private final WalletService walletService;
    private final NotificationService notificationService;

    public ProgressService(LearningGoalRepository goalRepository, MilestoneRepository milestoneRepository,
                           BookingRepository bookingRepository, UserService userService,
                           WalletService walletService, NotificationService notificationService) {
        this.goalRepository = goalRepository;
        this.milestoneRepository = milestoneRepository;
        this.bookingRepository = bookingRepository;
        this.userService = userService;
        this.walletService = walletService;
        this.notificationService = notificationService;
    }

    public List<GoalResponse> myGoals(String email) {
        User user = userService.getByEmail(email);
        return goalRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public GoalResponse addGoal(String email, GoalRequest r) {
        User user = userService.getByEmail(email);
        LearningGoal g = new LearningGoal();
        g.setUser(user);
        g.setTitle(r.title().trim());
        g.setSkillName(r.skillName());
        g.setTargetDate(r.targetDate());
        return toResponse(goalRepository.save(g));
    }

    public void deleteGoal(String email, Long id) {
        LearningGoal g = findOwnedGoal(email, id);
        milestoneRepository.deleteByGoalId(g.getId());
        goalRepository.delete(g);
    }

    public GoalResponse addMilestone(String email, Long goalId, MilestoneRequest r) {
        LearningGoal g = findOwnedGoal(email, goalId);
        Milestone m = new Milestone();
        m.setGoal(g);
        m.setTitle(r.title().trim());
        milestoneRepository.save(m);
        return toResponse(g);
    }

    public GoalResponse toggleMilestone(String email, Long milestoneId) {
        Milestone m = findOwnedMilestone(email, milestoneId);
        m.setCompleted(!m.isCompleted());
        milestoneRepository.save(m);

        LearningGoal g = m.getGoal();
        checkReward(g);
        return toResponse(g);
    }

    public GoalResponse deleteMilestone(String email, Long milestoneId) {
        Milestone m = findOwnedMilestone(email, milestoneId);
        LearningGoal g = m.getGoal();
        milestoneRepository.delete(m);
        return toResponse(g);
    }

    public ProgressSummary summary(String email) {
        User user = userService.getByEmail(email);
        long learned = bookingRepository.countByLearnerIdAndStatus(user.getId(), BookingStatus.COMPLETED);
        long taught = bookingRepository.countByTeacherIdAndStatus(user.getId(), BookingStatus.COMPLETED);
        // each completed session counts as 1 hour
        return new ProgressSummary(learned, taught, learned, taught);
    }

    // ---------- helpers ----------

    /** Bonus credits once per goal, only if the goal has enough milestones and all are done. */
    private void checkReward(LearningGoal g) {
        List<Milestone> ms = milestoneRepository.findByGoalIdOrderByIdAsc(g.getId());
        boolean allDone = ms.size() >= MIN_MILESTONES_FOR_BONUS && ms.stream().allMatch(Milestone::isCompleted);

        if (allDone && !g.isRewarded()
                && goalRepository.countByUserIdAndRewardedTrue(g.getUser().getId()) < MAX_REWARDED_GOALS) {
            g.setRewarded(true);
            goalRepository.save(g);
            walletService.apply(g.getUser(), GOAL_BONUS, "Goal completed: " + g.getTitle());
            notificationService.send(g.getUser(),
                    "Goal completed! You earned " + GOAL_BONUS + " bonus credits", "/progress");
        }
    }

    private LearningGoal findOwnedGoal(String email, Long id) {
        LearningGoal g = goalRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Goal not found"));
        if (!g.getUser().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This is not your goal");
        }
        return g;
    }

    private Milestone findOwnedMilestone(String email, Long id) {
        Milestone m = milestoneRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Milestone not found"));
        if (!m.getGoal().getUser().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This is not your milestone");
        }
        return m;
    }

    private GoalResponse toResponse(LearningGoal g) {
        List<Milestone> ms = milestoneRepository.findByGoalIdOrderByIdAsc(g.getId());
        long done = ms.stream().filter(Milestone::isCompleted).count();
        int progress = ms.isEmpty() ? 0 : (int) Math.round(done * 100.0 / ms.size());
        List<MilestoneResponse> items = ms.stream()
                .map(m -> new MilestoneResponse(m.getId(), m.getTitle(), m.isCompleted())).toList();
        return new GoalResponse(g.getId(), g.getTitle(), g.getSkillName(), g.getTargetDate(),
                progress, g.isRewarded(), items);
    }
}