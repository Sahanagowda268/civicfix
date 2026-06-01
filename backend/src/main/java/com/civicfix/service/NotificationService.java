package com.civicfix.service;

import com.civicfix.entity.Complaint;
import com.civicfix.entity.Notification;
import com.civicfix.entity.User;
import com.civicfix.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public List<Notification> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUnreadUserNotifications(Long userId) {
        return notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId);
    }

    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setRead(true);
            notificationRepository.save(notification);
        });
    }

    @Async
    public void sendLoginAlert(User user) {
        String message = "Hello " + user.getUsername() + ", you have successfully logged into CivicFix at " + LocalDateTime.now() + ".";
        
        // 1. Save In-App Notification
        Notification notification = Notification.builder()
                .user(user)
                .message("Login detected: " + LocalDateTime.now())
                .status("INFO")
                .read(false)
                .build();
        notificationRepository.save(notification);

        // 2. Send Email
        sendEmail(user.getEmail(), "CivicFix Login Alert", message);
    }

    @Async
    public void sendStatusUpdate(Complaint complaint) {
        User citizen = complaint.getCitizen();
        String title = complaint.getTitle();
        String status = complaint.getStatus();
        String remarks = complaint.getAdminRemarks() != null ? complaint.getAdminRemarks() : "No remarks provided.";
        
        String message = String.format("Update on your complaint: '%s'\n\nStatus changed to: %s\n\nAdmin Remarks: %s\n\nTimestamp: %s",
                title, status, remarks, LocalDateTime.now());

        // 1. Save In-App Notification
        Notification notification = Notification.builder()
                .user(citizen)
                .complaintId(complaint.getId())
                .message("Complaint status updated to " + status + ": " + title)
                .status(status)
                .read(false)
                .build();
        notificationRepository.save(notification);

        // 2. Send Email
        sendEmail(citizen.getEmail(), "CivicFix Status Update: " + title, message);
    }

    private void sendEmail(String to, String subject, String text) {
        if (mailSender == null) {
            System.err.println("Mail sender is not configured. Email skipped.");
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            message.setFrom("civicfix.system@gmail.com");
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }
}
