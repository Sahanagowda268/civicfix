package com.civicfix.controller;

import com.civicfix.entity.WorkerAssignment;
import com.civicfix.entity.User;
import com.civicfix.repository.UserRepository;
import com.civicfix.repository.WorkerAssignmentRepository;
import com.civicfix.service.ComplaintService;
import com.civicfix.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/worker")
@PreAuthorize("hasRole('WORKER')")
public class WorkerController {
    @Autowired
    private WorkerAssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ComplaintService complaintService;

    @Autowired
    private com.civicfix.service.NotificationService notificationService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/assignments/{workerId}")
    public ResponseEntity<List<WorkerAssignment>> getAssignments(@PathVariable Long workerId) {
        User worker = userRepository.findById(workerId).orElseThrow();
        return ResponseEntity.ok(assignmentRepository.findByWorker(worker));
    }

    @PostMapping("/update-progress")
    public ResponseEntity<?> updateProgress(@RequestParam("assignmentId") Long assignmentId,
                                           @RequestParam("status") String status,
                                           @RequestParam(value = "proof", required = false) MultipartFile proof) {
        WorkerAssignment assignment = assignmentRepository.findById(assignmentId).orElseThrow();
        assignment.setStatus(status);

        if (proof != null && !proof.isEmpty()) {
            String path = fileStorageService.storeFile(proof, "proofs");
            assignment.setCompletionProofPath(path);
        }

        assignmentRepository.save(assignment);
        complaintService.updateStatus(assignment.getComplaint().getId(), status);
        
        com.civicfix.entity.Complaint complaint = assignment.getComplaint();
        complaint.setStatus(status);
        try {
            notificationService.sendStatusUpdate(complaint);
        } catch (Exception ex) {
            System.err.println("Failed to send status update notification: " + ex.getMessage());
        }

        return ResponseEntity.ok("Progress updated");
    }
}
