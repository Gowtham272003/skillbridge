package com.skillbridge.repository;

import com.skillbridge.entity.LearningGoal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LearningGoalRepository extends JpaRepository<LearningGoal, Long> {
    List<LearningGoal> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserIdAndRewardedTrue(Long userId);
}