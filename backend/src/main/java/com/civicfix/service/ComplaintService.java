package com.civicfix.service;

import com.civicfix.entity.Complaint;
import com.civicfix.entity.User;
import com.civicfix.repository.ComplaintRepository;
import com.civicfix.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {
    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private UserRepository userRepository;

    public Complaint saveComplaint(Complaint complaint) {
        if (complaint.getStatus() == null) {
            complaint.setStatus("SUBMITTED");
        }
        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public List<Complaint> getComplaintsByCitizen(Long citizenId) {
        User citizen = userRepository.findById(citizenId).orElseThrow();
        return complaintRepository.findByCitizen(citizen);
    }

    public Complaint getComplaintById(Long id) {
        return complaintRepository.findById(id).orElseThrow();
    }

    public void updateStatus(Long id, String status) {
        Complaint complaint = getComplaintById(id);
        complaint.setStatus(status);
        complaintRepository.save(complaint);
    }
}
