package com.civicfix.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Long complaintId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    private String status;

    @Column(name = "is_read", columnDefinition = "boolean default false")
    private boolean read;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
