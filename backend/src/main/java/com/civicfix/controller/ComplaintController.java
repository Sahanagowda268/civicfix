package com.civicfix.controller;

import com.civicfix.entity.Complaint;
import com.civicfix.entity.ComplaintMedia;
import com.civicfix.entity.User;
import com.civicfix.repository.UserRepository;
import com.civicfix.service.ComplaintService;
import com.civicfix.service.FileStorageService;
import com.civicfix.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AIService aiService;

    @PostMapping("/report")
    @PreAuthorize("hasRole('CITIZEN') or hasRole('ADMIN')")
    public ResponseEntity<?> reportComplaint(
            @RequestParam("citizenId") Long citizenId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("priority") String priority,
            @RequestParam("latitude") Double latitude,
            @RequestParam("longitude") Double longitude,
            @RequestParam("address") String address,
            @RequestParam("anonymous") boolean anonymous,
            @RequestParam(value = "department", required = false) String department,
            @RequestParam(value = "confidence", required = false) String confidence,
            @RequestParam(value = "images", required = false) MultipartFile[] images,
            @RequestParam(value = "video", required = false) MultipartFile video
    ) {
        User citizen = userRepository.findById(citizenId).orElseThrow();

        Complaint complaint = Complaint.builder()
                .citizen(citizen)
                .title(title)
                .description(description)
                .category(category)
                .priority(priority)
                .latitude(latitude)
                .longitude(longitude)
                .address(address)
                .anonymous(anonymous)
                .department(department)
                .aiConfidence(confidence)
                .status("SUBMITTED")
                .build();

        List<ComplaintMedia> mediaList = new ArrayList<>();
        if (images != null) {
            for (MultipartFile image : images) {
                String path = fileStorageService.storeFile(image, "images");
                mediaList.add(new ComplaintMedia(null, complaint, path, "IMAGE"));
            }
        }
        if (video != null && !video.isEmpty()) {
            String path = fileStorageService.storeFile(video, "videos");
            mediaList.add(new ComplaintMedia(null, complaint, path, "VIDEO"));
        }

        complaint.setMedia(mediaList);
        return ResponseEntity.ok(complaintService.saveComplaint(complaint));
    }

    @GetMapping("/history/{citizenId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<List<Complaint>> getHistory(@PathVariable Long citizenId) {
        return ResponseEntity.ok(complaintService.getComplaintsByCitizen(citizenId));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Complaint>> getAll() {
        return ResponseEntity.ok(complaintService.getAllComplaints());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Complaint> getById(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getComplaintById(id));
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyze(@RequestBody Map<String, String> request) {
        return ResponseEntity.ok(aiService.analyzeComplaint(request.get("text"), request.get("address")));
    }
}
