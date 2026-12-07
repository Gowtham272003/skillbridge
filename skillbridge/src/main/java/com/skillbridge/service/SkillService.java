package com.skillbridge.service;

import com.skillbridge.dto.Dtos.SkillRequest;
import com.skillbridge.dto.Dtos.SkillResponse;
import com.skillbridge.entity.Level;
import com.skillbridge.entity.Skill;
import com.skillbridge.entity.SkillType;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.SkillRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserService userService;

    public SkillService(SkillRepository skillRepository, UserService userService) {
        this.skillRepository = skillRepository;
        this.userService = userService;
    }

    public SkillResponse add(String email, SkillRequest r) {
        User user = userService.getByEmail(email);
        Skill skill = new Skill();
        apply(skill, r);
        skill.setUser(user);
        return toResponse(skillRepository.save(skill));
    }

    public SkillResponse update(String email, Long id, SkillRequest r) {
        Skill skill = findOwned(email, id);
        apply(skill, r);
        return toResponse(skillRepository.save(skill));
    }

    public void delete(String email, Long id) {
        skillRepository.delete(findOwned(email, id));
    }

    public List<SkillResponse> mySkills(String email) {
        User user = userService.getByEmail(email);
        return forUser(user.getId());
    }

    public List<SkillResponse> forUser(Long userId) {
        return skillRepository.findByUserId(userId).stream().map(this::toResponse).toList();
    }

    public List<SkillResponse> search(SkillType type, String category, Level level, String keyword) {
        return skillRepository.findAll().stream()
                .filter(s -> type == null || s.getType() == type)
                .filter(s -> category == null || category.isBlank() || s.getCategory().equalsIgnoreCase(category))
                .filter(s -> level == null || s.getLevel() == level)
                .filter(s -> keyword == null || keyword.isBlank()
                        || s.getName().toLowerCase().contains(keyword.toLowerCase()))
                .map(this::toResponse)
                .toList();
    }

    private Skill findOwned(String email, Long id) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Skill not found"));
        if (!skill.getUser().getEmail().equals(email)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This is not your skill");
        }
        return skill;
    }

    private void apply(Skill skill, SkillRequest r) {
        skill.setName(r.name().trim());
        skill.setCategory(r.category().trim());
        skill.setLevel(r.level());
        skill.setDescription(r.description());
        skill.setType(r.type());
    }

    private SkillResponse toResponse(Skill s) {
        return new SkillResponse(s.getId(), s.getName(), s.getCategory(), s.getLevel(),
                s.getDescription(), s.getType(), s.getUser().getId(), s.getUser().getName());
    }
}