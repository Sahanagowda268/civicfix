package com.civicfix.controller;

import com.civicfix.entity.User;
import com.civicfix.repository.UserRepository;
import com.civicfix.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("*")
public class UserController {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getUserProfile(@PathVariable Long id) {
        return ResponseEntity.ok(userRepository.findById(id).orElseThrow());
    }

    @PostMapping("/update")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request) {
        Long id = Long.valueOf(request.get("id"));
        User user = userRepository.findById(id).orElseThrow();
        
        user.setFullName(request.get("fullName"));
        user.setPhone(request.get("phone"));
        user.setAddress(request.get("address"));
        user.setCitizenId(request.get("citizenId"));
        
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/upload-photo")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> uploadPhoto(
            @RequestParam("id") Long id,
            @RequestParam("photo") MultipartFile photo
    ) {
        User user = userRepository.findById(id).orElseThrow();
        String path = fileStorageService.storeFile(photo, "profiles");
        user.setProfilePhoto(path);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("photoPath", path));
    }
}
