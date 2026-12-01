package com.skillbridge.repository;

import com.skillbridge.entity.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByGoalIdOrderByIdAsc(Long goalId);
    void deleteByGoalId(Long goalId);
}