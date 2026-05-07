package com.internship.phishingsimulator;

import com.internship.phishingsimulator.entity.AuditLog;
import com.internship.phishingsimulator.repository.AuditLogRepository;
import com.internship.phishingsimulator.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuditLogControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired AuditLogRepository auditRepo;
    @Autowired UserRepository userRepo;

    @BeforeEach
    void setup() {
        auditRepo.deleteAll();
        userRepo.deleteAll();
    }

    @Test
    void getAuditLogs_empty_returns200AndEmptyList() throws Exception {
        mockMvc.perform(get("/audit-logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void getAuditLogs_withEntries_returnsNewestFirst() throws Exception {
        AuditLog older = new AuditLog("CREATE", "User", 1L,
                LocalDateTime.now().minusMinutes(5));
        AuditLog newer = new AuditLog("DELETE", "User", 2L,
                LocalDateTime.now());

        auditRepo.save(older);
        auditRepo.save(newer);

        mockMvc.perform(get("/audit-logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                // newest first — DELETE should be index 0
                .andExpect(jsonPath("$[0].action").value("DELETE"))
                .andExpect(jsonPath("$[1].action").value("CREATE"));
    }

    @Test
    void getAuditLogs_containsExpectedFields() throws Exception {
        auditRepo.save(new AuditLog("UPDATE", "User", 42L, LocalDateTime.now()));

        mockMvc.perform(get("/audit-logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].action").value("UPDATE"))
                .andExpect(jsonPath("$[0].entityName").value("User"))
                .andExpect(jsonPath("$[0].entityId").value(42))
                .andExpect(jsonPath("$[0].timestamp").exists());
    }
}
