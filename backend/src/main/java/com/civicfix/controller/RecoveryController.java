package com.civicfix.controller;

import com.civicfix.entity.Role;
import com.civicfix.entity.User;
import com.civicfix.repository.RoleRepository;
import com.civicfix.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashSet;
import java.util.Set;

@RestController
@RequestMapping("/api/recovery")
public class RecoveryController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @GetMapping("/fix-admin")
    public String fixAdmin() {
        try {
            // 1. Ensure Roles exist
            if (!roleRepository.findByName("ROLE_ADMIN").isPresent()) {
                roleRepository.save(new Role(null, "ROLE_ADMIN"));
            }
            if (!roleRepository.findByName("ROLE_CITIZEN").isPresent()) {
                roleRepository.save(new Role(null, "ROLE_CITIZEN"));
            }

            Role adminRole = roleRepository.findByName("ROLE_ADMIN").get();

            // 2. Update or Create Admin
            User admin = userRepository.findByUsername("admin").orElse(new User());
            admin.setUsername("admin");
            admin.setEmail("admin@civicfix.com");
            admin.setPassword(encoder.encode("admin123"));
            admin.setFullName("System Administrator");
            
            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);
            admin.setRoles(roles);

            userRepository.save(admin);
            
            return "SUCCESS: Admin 'admin' has been reset with password 'admin123' and ROLE_ADMIN.";
        } catch (Exception e) {
            return "FAILURE: " + e.getMessage();
        }
    }
}
