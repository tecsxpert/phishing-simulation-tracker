package com.internship.phishingsimulator.controller;

import com.internship.phishingsimulator.entity.AuditLog;
import com.internship.phishingsimulator.repository.AuditLogRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Audit Logs", description = "Read-only audit trail of all CUD operations")
@RestController
@RequestMapping("/audit-logs")
@CrossOrigin(origins = "http://localhost:5173")
public class AuditLogController {

    private final AuditLogRepository repo;

    public AuditLogController(AuditLogRepository repo) {
        this.repo = repo;
    }

    @Operation(summary = "Get all audit logs", description = "Returns all audit log entries ordered by timestamp descending")
    @ApiResponse(responseCode = "200", description = "List of audit log entries")
    @GetMapping
    public List<AuditLog> getAll() {
        return repo.findAllByOrderByTimestampDesc();
    }
}
