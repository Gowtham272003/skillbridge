package com.skillbridge.config;

import com.skillbridge.entity.Role;
import com.skillbridge.entity.User;
import com.skillbridge.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private static final String ADMIN_EMAIL = "admin@skillbridge.com";

    // NEW: read from the ADMIN_PASSWORD environment variable, or use this local default
    private static final String ADMIN_PASSWORD =
            System.getenv().getOrDefault("ADMIN_PASSWORD", "Admin@123");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.existsByEmail(ADMIN_EMAIL)) return;

        User admin = new User();
        admin.setName("Administrator");
        admin.setEmail(ADMIN_EMAIL);
        admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
        admin.setCollege("SkillBridge");
        admin.setDepartment("Admin");
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
        System.out.println("Default admin created: " + ADMIN_EMAIL);
    }
}