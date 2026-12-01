package com.skillbridge.service;

import com.skillbridge.dto.Dtos.MatchResponse;
import com.skillbridge.entity.Role;
import com.skillbridge.entity.Skill;
import com.skillbridge.entity.SkillType;
import com.skillbridge.entity.User;
import com.skillbridge.repository.ReviewRepository;
import com.skillbridge.repository.SkillRepository;
import com.skillbridge.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchService {

    private static final List<String> DAY_ORDER = List.of("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN");

    private final UserService userService;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final ReviewRepository reviewRepository;

    public MatchService(UserService userService, UserRepository userRepository,
                        SkillRepository skillRepository, ReviewRepository reviewRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.reviewRepository = reviewRepository;
    }

    /**
     * Score out of 100:
     *   +40 if they can teach something I want to learn
     *   +40 if they want to learn something I can teach
     *   +20 availability: common days with overlapping hours (+10 if days match but hours do not)
     */
    public List<MatchResponse> findMatches(String email) {
        User me = userService.getByEmail(email);

        Map<Long, List<Skill>> skillsByUser = skillRepository.findAll().stream()
                .collect(Collectors.groupingBy(s -> s.getUser().getId()));

        List<Skill> mySkills = skillsByUser.getOrDefault(me.getId(), List.of());
        Set<String> iOffer = names(mySkills, SkillType.OFFERED);
        Set<String> iWant = names(mySkills, SkillType.WANTED);

        List<MatchResponse> matches = new ArrayList<>();

        for (User other : userRepository.findAll()) {
            if (other.getId().equals(me.getId()) || other.getRole() == Role.ADMIN || !other.isEnabled()) {
                continue;
            }
            List<Skill> theirSkills = skillsByUser.getOrDefault(other.getId(), List.of());

            List<String> canTeachYou = theirSkills.stream()
                    .filter(s -> s.getType() == SkillType.OFFERED && iWant.contains(s.getName().toLowerCase()))
                    .map(Skill::getName).toList();

            List<String> wantsFromYou = theirSkills.stream()
                    .filter(s -> s.getType() == SkillType.WANTED && iOffer.contains(s.getName().toLowerCase()))
                    .map(Skill::getName).toList();

            if (canTeachYou.isEmpty() && wantsFromYou.isEmpty()) {
                continue;
            }

            List<String> common = commonDays(me, other);
            int availability = common.isEmpty() ? 0 : (hoursOverlap(me, other) ? 20 : 10);

            int score = (canTeachYou.isEmpty() ? 0 : 40)
                    + (wantsFromYou.isEmpty() ? 0 : 40)
                    + availability;

            matches.add(new MatchResponse(other.getId(), other.getName(), other.getCollege(),
                    other.getDepartment(), canTeachYou, wantsFromYou, score,
                    reviewRepository.averageRating(other.getId()), common, availability));
        }

        matches.sort(Comparator.comparingInt(MatchResponse::score).reversed());
        return matches;
    }

    private Set<String> names(List<Skill> skills, SkillType type) {
        return skills.stream()
                .filter(s -> s.getType() == type)
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());
    }

    private Set<String> days(User u) {
        if (u.getAvailableDays() == null || u.getAvailableDays().isBlank()) return Set.of();
        return Arrays.stream(u.getAvailableDays().split(","))
                .map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toSet());
    }

    private List<String> commonDays(User a, User b) {
        Set<String> da = days(a), db = days(b);
        return DAY_ORDER.stream().filter(d -> da.contains(d) && db.contains(d)).toList();
    }

    private boolean hoursOverlap(User a, User b) {
        Integer f1 = a.getAvailableFrom(), t1 = a.getAvailableTo();
        Integer f2 = b.getAvailableFrom(), t2 = b.getAvailableTo();
        if (f1 == null || t1 == null || f2 == null || t2 == null) return true;
        return Math.max(f1, f2) < Math.min(t1, t2);
    }
}