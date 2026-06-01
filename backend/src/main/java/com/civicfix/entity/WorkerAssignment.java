package com.civicfix.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "worker_assignments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkerAssignment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne
    @JoinColumn(name = "worker_id", nullable = false)
    private User worker;

    @CreationTimestamp
    private LocalDateTime assignedAt;

    private String completionProofPath;
    private String status; // ASSIGNED, IN_PROGRESS, COMPLETED
}
