package com.internship.phishingsimulator;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.internship.phishingsimulator.entity.User;
import com.internship.phishingsimulator.repository.AuditLogRepository;
import com.internship.phishingsimulator.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired UserRepository userRepo;
    @Autowired AuditLogRepository auditRepo;

    private User saved;

    @BeforeEach
    void setup() {
        auditRepo.deleteAll();
        userRepo.deleteAll();

        User u = new User();
        u.setName("Alice");
        u.setEmail("alice@example.com");
        u.setDeleted(false);
        u.setCreatedAt(LocalDateTime.now());
        saved = userRepo.save(u);
    }

    // ── GET /users/all ────────────────────────────────────────────────────────

    @Test
    void getAllUsers_returnsPageWithOneUser() throws Exception {
        mockMvc.perform(get("/users/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].name").value("Alice"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void getAllUsers_searchByName_returnsMatch() throws Exception {
        mockMvc.perform(get("/users/all").param("q", "alice"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)));
    }

    @Test
    void getAllUsers_searchNoMatch_returnsEmpty() throws Exception {
        mockMvc.perform(get("/users/all").param("q", "zzznomatch"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(0)));
    }

    @Test
    void getAllUsers_statusDeleted_returnsEmpty() throws Exception {
        // saved user is active, so deleted filter should return nothing
        mockMvc.perform(get("/users/all").param("status", "deleted"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(0)));
    }

    @Test
    void getAllUsers_pagination_respectsPageSize() throws Exception {
        // add a second user
        User u2 = new User();
        u2.setName("Bob");
        u2.setEmail("bob@example.com");
        u2.setDeleted(false);
        u2.setCreatedAt(LocalDateTime.now());
        userRepo.save(u2);

        mockMvc.perform(get("/users/all").param("page", "0").param("size", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.totalElements").value(2));
    }

    // ── GET /users/{id} ───────────────────────────────────────────────────────

    @Test
    void getUserById_existingActive_returns200() throws Exception {
        mockMvc.perform(get("/users/" + saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("alice@example.com"));
    }

    @Test
    void getUserById_notFound_returns404() throws Exception {
        mockMvc.perform(get("/users/99999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getUserById_deletedUser_returns404() throws Exception {
        saved.setDeleted(true);
        userRepo.save(saved);

        mockMvc.perform(get("/users/" + saved.getId()))
                .andExpect(status().isNotFound());
    }

    // ── GET /users/search ─────────────────────────────────────────────────────

    @Test
    void searchUsers_matchingQuery_returnsList() throws Exception {
        mockMvc.perform(get("/users/search").param("q", "alice"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].email").value("alice@example.com"));
    }

    @Test
    void searchUsers_emptyQuery_returnsAll() throws Exception {
        mockMvc.perform(get("/users/search"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ── POST /users ───────────────────────────────────────────────────────────

    @Test
    void createUser_validPayload_returns200AndUser() throws Exception {
        Map<String, String> body = Map.of("name", "Charlie", "email", "charlie@example.com");

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Charlie"))
                .andExpect(jsonPath("$.email").value("charlie@example.com"))
                .andExpect(jsonPath("$.deleted").value(false));
    }

    @Test
    void createUser_missingName_returns400() throws Exception {
        Map<String, String> body = Map.of("email", "noname@example.com");

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createUser_invalidEmail_returns400() throws Exception {
        Map<String, String> body = Map.of("name", "Bad", "email", "not-an-email");

        mockMvc.perform(post("/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isBadRequest());
    }

    // ── PUT /users/{id} ───────────────────────────────────────────────────────

    @Test
    void updateUser_validPayload_returns200AndUpdated() throws Exception {
        Map<String, String> body = Map.of("name", "Alice Updated", "email", "alice@example.com");

        mockMvc.perform(put("/users/" + saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice Updated"));
    }

    @Test
    void updateUser_notFound_returns404() throws Exception {
        Map<String, String> body = Map.of("name", "Ghost", "email", "ghost@example.com");

        mockMvc.perform(put("/users/99999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isNotFound());
    }

    // ── DELETE /users/{id} ────────────────────────────────────────────────────

    @Test
    void deleteUser_existing_returns204() throws Exception {
        mockMvc.perform(delete("/users/" + saved.getId()))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteUser_softDeletesNotRemoves() throws Exception {
        mockMvc.perform(delete("/users/" + saved.getId()))
                .andExpect(status().isNoContent());

        // user still exists in DB, just marked deleted
        User u = userRepo.findById(saved.getId()).orElseThrow();
        assert u.isDeleted();
    }

    @Test
    void deleteUser_notFound_returns404() throws Exception {
        mockMvc.perform(delete("/users/99999"))
                .andExpect(status().isNotFound());
    }

    // ── GET /users/stats ──────────────────────────────────────────────────────

    @Test
    void getStats_returns200WithExpectedFields() throws Exception {
        mockMvc.perform(get("/users/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(1))
                .andExpect(jsonPath("$.deletedUsers").value(0))
                .andExpect(jsonPath("$.totalCampaigns").exists())
                .andExpect(jsonPath("$.totalClicks").exists());
    }

    // ── GET /users/analytics ─────────────────────────────────────────────────

    @Test
    void getAnalytics_daily_returns200WithChartData() throws Exception {
        mockMvc.perform(get("/users/analytics").param("period", "daily"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chartData").isArray());
    }

    @Test
    void getAnalytics_monthly_returns200() throws Exception {
        mockMvc.perform(get("/users/analytics").param("period", "monthly"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.chartData").isArray());
    }

    // ── GET /users/export ─────────────────────────────────────────────────────

    @Test
    void exportCSV_returns200WithCsvContentType() throws Exception {
        mockMvc.perform(get("/users/export"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andExpect(header().string("Content-Disposition", containsString("attachment")))
                .andExpect(content().string(containsString("ID,Name,Email")));
    }

    @Test
    void exportCSV_containsUserData() throws Exception {
        String body = mockMvc.perform(get("/users/export"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        assert body.contains("Alice");
        assert body.contains("alice@example.com");
    }

    // ── POST /users/upload ────────────────────────────────────────────────────

    @Test
    void upload_validCsv_returns200WithImportSummary() throws Exception {
        String csv = "name,email\nBob,bob@example.com\nCarol,carol@example.com\n";
        MockMultipartFile file = new MockMultipartFile(
                "file", "users.csv", "text/csv", csv.getBytes());

        mockMvc.perform(multipart("/users/upload").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imported").value(2))
                .andExpect(jsonPath("$.skipped").value(0));
    }

    @Test
    void upload_wrongFileType_returns400() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "users.txt", "text/plain", "name,email\n".getBytes());

        mockMvc.perform(multipart("/users/upload").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Only CSV files are allowed"));
    }

    @Test
    void upload_emptyFile_returns400() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "empty.csv", "text/csv", new byte[0]);

        mockMvc.perform(multipart("/users/upload").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("File is empty"));
    }

    @Test
    void upload_invalidRows_skipsAndReports() throws Exception {
        // row 2 has no email, row 3 is valid
        String csv = "name,email\nNoEmail\nDave,dave@example.com\n";
        MockMultipartFile file = new MockMultipartFile(
                "file", "users.csv", "text/csv", csv.getBytes());

        mockMvc.perform(multipart("/users/upload").file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imported").value(1))
                .andExpect(jsonPath("$.skipped").value(1));
    }
}
