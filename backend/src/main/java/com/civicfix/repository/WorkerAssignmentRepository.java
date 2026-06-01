package com.civicfix.repository;

import com.civicfix.entity.WorkerAssignment;
import com.civicfix.entity.User;
import com.civicfix.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkerAssignmentRepository extends JpaRepository<WorkerAssignment, Long> {
    List<WorkerAssignment> findByWorker(User worker);
    Optional<WorkerAssignment> findByComplaint(Complaint complaint);
}
