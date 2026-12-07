package com.skillbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String college;
    private String department;
    private String academicYear;

    @Column(length = 500)
    private String bio;

    private String github;
    private String linkedin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.STUDENT;

    private int credits = 0;
    private int reputationPoints = 0;
    private boolean enabled = true;
    private LocalDateTime createdAt = LocalDateTime.now();

    // NEW: availability, e.g. "MON,WED,FRI" and hours 9 to 17
    private String availableDays;
    private Integer availableFrom;
    private Integer availableTo;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getCollege() { return college; }
    public void setCollege(String college) { this.college = college; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public String getGithub() { return github; }
    public void setGithub(String github) { this.github = github; }
    public String getLinkedin() { return linkedin; }
    public void setLinkedin(String linkedin) { this.linkedin = linkedin; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    public int getCredits() { return credits; }
    public void setCredits(int credits) { this.credits = credits; }
    public int getReputationPoints() { return reputationPoints; }
    public void setReputationPoints(int reputationPoints) { this.reputationPoints = reputationPoints; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public String getAvailableDays() { return availableDays; }              // NEW
    public void setAvailableDays(String availableDays) { this.availableDays = availableDays; } // NEW
    public Integer getAvailableFrom() { return availableFrom; }             // NEW
    public void setAvailableFrom(Integer availableFrom) { this.availableFrom = availableFrom; } // NEW
    public Integer getAvailableTo() { return availableTo; }                 // NEW
    public void setAvailableTo(Integer availableTo) { this.availableTo = availableTo; } // NEW
}