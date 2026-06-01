package com.civicfix.controller;

import com.civicfix.entity.Complaint;
import com.civicfix.entity.User;
import com.civicfix.entity.WorkerAssignment;
import com.civicfix.repository.UserRepository;
import com.civicfix.repository.WorkerAssignmentRepository;
import com.civicfix.service.ComplaintService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private com.civicfix.service.NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WorkerAssignmentRepository assignmentRepository;

    @GetMapping("/workers")
    public ResponseEntity<List<User>> getWorkers() {
        return ResponseEntity.ok(userRepository.findByRoles_Name("ROLE_WORKER"));
    }
    
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> userList = users.stream().map(user -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", user.getId());
            map.put("username", user.getUsername());
            map.put("email", user.getEmail());
            map.put("fullName", user.getFullName());
            map.put("roles", user.getRoles());
            map.put("citizenId", user.getCitizenId());
            map.put("complaintCount", complaintService.getComplaintsByCitizen(user.getId()).size());
            return map;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(userList);
    }

    @PostMapping("/assign")
    public ResponseEntity<?> assignWorker(@RequestBody Map<String, Long> request) {
        Long complaintId = request.get("complaintId");
        Long workerId = request.get("workerId");

        Complaint complaint = complaintService.getComplaintById(complaintId);
        User worker = userRepository.findById(workerId).orElseThrow();

        WorkerAssignment assignment = WorkerAssignment.builder()
                .complaint(complaint)
                .worker(worker)
                .status("ASSIGNED")
                .build();

        assignmentRepository.save(assignment);
        complaintService.updateStatus(complaintId, "ASSIGNED");
        
        complaint.setStatus("ASSIGNED");
        try {
            notificationService.sendStatusUpdate(complaint);
        } catch (Exception ex) {
            System.err.println("Failed to send assignment notification: " + ex.getMessage());
        }

        return ResponseEntity.ok("Worker assigned successfully");
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        List<Complaint> all = complaintService.getAllComplaints();
        Map<String, Long> categoryCount = new HashMap<>();
        List<String> allowedCategories = List.of("Garbage", "Water Leakage", "Pothole", "Drainage", "Streetlight");
        for (String cat : allowedCategories) {
            categoryCount.put(cat, 0L);
        }
        categoryCount.put("Others", 0L);

        for (Complaint c : all) {
            String cat = c.getCategory();
            if (cat != null && allowedCategories.contains(cat)) {
                categoryCount.put(cat, categoryCount.get(cat) + 1);
            } else {
                categoryCount.put("Others", categoryCount.get("Others") + 1);
            }
        }
        
        Map<String, Long> statusCount = all.stream()
                .collect(Collectors.groupingBy(Complaint::getStatus, Collectors.counting()));

        return ResponseEntity.ok(Map.of(
                "total", all.size(),
                "categories", categoryCount,
                "statuses", statusCount
        ));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportAuditCsv() {
        List<Complaint> all = complaintService.getAllComplaints();
        StringBuilder csv = new StringBuilder("Title,Category,Citizen Username,Status,Priority,Created Date\n");
        for (Complaint c : all) {
            String title = (c.getTitle() != null) ? c.getTitle().replace(",", " ").replace("\n", " ") : "N/A";
            String category = (c.getCategory() != null) ? c.getCategory().replace(",", " ") : "N/A";
            String username = (c.getCitizen() != null && c.getCitizen().getUsername() != null) ? c.getCitizen().getUsername().replace(",", " ") : "N/A";
            String status = (c.getStatus() != null) ? c.getStatus() : "N/A";
            String priority = (c.getPriority() != null) ? c.getPriority() : "N/A";
            String createdDate = (c.getCreatedAt() != null) ? c.getCreatedAt().toString() : "N/A";
            
            csv.append(title).append(",")
               .append(category).append(",")
               .append(username).append(",")
               .append(status).append(",")
               .append(priority).append(",")
               .append(createdDate).append("\n");
        }
        
        byte[] csvBytes = csv.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.set(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=quarterly_audit.csv");
        headers.set(org.springframework.http.HttpHeaders.CONTENT_TYPE, "text/csv");
        
        return new ResponseEntity<>(csvBytes, headers, org.springframework.http.HttpStatus.OK);
    }

    @PostMapping("/update-complaint")
    public ResponseEntity<?> updateComplaint(@RequestBody Map<String, Object> request) {
        Long complaintId = Long.valueOf(request.get("complaintId").toString());
        String status = (String) request.get("status");
        String priority = (String) request.get("priority");
        String remarks = (String) request.get("remarks");

        Complaint complaint = complaintService.getComplaintById(complaintId);
        if (status != null) complaint.setStatus(status);
        if (priority != null) complaint.setPriority(priority);
        if (remarks != null) complaint.setAdminRemarks(remarks);

        complaintService.saveComplaint(complaint);
        
        if (status != null) {
            try {
                notificationService.sendStatusUpdate(complaint);
            } catch (Exception ex) {
                System.err.println("Failed to send status update notification: " + ex.getMessage());
            }
        }
        
        return ResponseEntity.ok("Complaint updated successfully");
    }
}
