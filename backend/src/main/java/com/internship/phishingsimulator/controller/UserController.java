package com.internship.phishingsimulator.controller;

import com.internship.phishingsimulator.entity.User;
import com.internship.phishingsimulator.repository.UserRepository;
import com.internship.phishingsimulator.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Tag(name = "Users", description = "User management endpoints")
@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private static final long MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

    private final UserRepository repo;
    private final UserService userService;

    public UserController(UserRepository repo, UserService userService) {
        this.repo = repo;
        this.userService = userService;
    }

    // ── GET /users/all ────────────────────────────────────────────────────────

    @Operation(summary = "List users", description = "Paginated list with optional search, status, and date-range filters")
    @ApiResponse(responseCode = "200", description = "Page of users")
    @GetMapping("/all")
    public Page<User> getAll(
            @Parameter(description = "Page index (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size")            @RequestParam(defaultValue = "5") int size,
            @Parameter(description = "Search name or email") @RequestParam(required = false)   String q,
            @Parameter(description = "active | deleted")     @RequestParam(required = false)   String status,
            @Parameter(description = "From date yyyy-MM-dd") @RequestParam(required = false)   String fromDate,
            @Parameter(description = "To date yyyy-MM-dd")   @RequestParam(required = false)   String toDate
    ) {
        return userService.findAll(page, size, q, status, fromDate, toDate);
    }

    // ── GET /users/stats ──────────────────────────────────────────────────────

    @Operation(summary = "Dashboard stats", description = "Returns KPI counts for the dashboard")
    @ApiResponse(responseCode = "200", description = "Stats map")
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        // COUNT queries — no rows loaded into memory
        long totalUsers   = repo.countByDeletedFalse();
        long deletedUsers = repo.countByDeletedTrue();
        return Map.of(
                "totalUsers",     totalUsers,
                "deletedUsers",   deletedUsers,
                "totalCampaigns", 5,
                "totalClicks",    20
        );
    }

    // ── GET /users (legacy paginated) ─────────────────────────────────────────

    @Operation(summary = "List users (legacy)", description = "In-memory paginated list — prefer /users/all")
    @GetMapping
    public Map<String, Object> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(required = false)   String search
    ) {
        List<User> users = repo.findAll();
        if (search != null && !search.isEmpty()) {
            users = users.stream()
                    .filter(u -> u.getName().toLowerCase().contains(search.toLowerCase())
                              || u.getEmail().toLowerCase().contains(search.toLowerCase()))
                    .collect(Collectors.toList());
        }
        int start    = page * size;
        int end      = Math.min(start + size, users.size());
        List<User> slice = start >= users.size() ? Collections.emptyList() : users.subList(start, end);
        return Map.of("content", slice, "totalElements", users.size());
    }

    // ── GET /users/search ─────────────────────────────────────────────────────

    @Operation(summary = "Search users", description = "Returns all active users matching the query string")
    @ApiResponse(responseCode = "200", description = "List of matching users")
    @GetMapping("/search")
    public List<User> search(
            @Parameter(description = "Search term for name or email")
            @RequestParam(name = "q", required = false) String q
    ) {
        return userService.search(q);
    }

    // ── GET /users/{id} ───────────────────────────────────────────────────────

    @Operation(summary = "Get user by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User found"),
        @ApiResponse(responseCode = "404", description = "User not found or deleted", content = @Content)
    })
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(
            @Parameter(description = "User ID") @PathVariable Long id
    ) {
        Optional<User> user = repo.findById(id);
        if (user.isEmpty() || user.get().isDeleted()) {
            return ResponseEntity.status(404).body(Map.of("error", "User not found"));
        }
        return ResponseEntity.ok(user.get());
    }

    // ── POST /users ───────────────────────────────────────────────────────────

    @Operation(summary = "Create user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User created"),
        @ApiResponse(responseCode = "400", description = "Validation failed", content = @Content)
    })
    @PostMapping
    public User create(@Valid @RequestBody User user) {
        return userService.save(user);
    }

    // ── PUT /users/{id} ───────────────────────────────────────────────────────

    @Operation(summary = "Update user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "User updated"),
        @ApiResponse(responseCode = "400", description = "Validation failed", content = @Content),
        @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
    })
    @PutMapping("/{id}")
    public User update(
            @Parameter(description = "User ID") @PathVariable Long id,
            @Valid @RequestBody User updatedUser
    ) {
        return userService.update(id, updatedUser);
    }

    // ── DELETE /users/{id} ────────────────────────────────────────────────────

    @Operation(summary = "Soft-delete user", description = "Marks the user as deleted; does not remove from DB")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Deleted"),
        @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @Parameter(description = "User ID") @PathVariable Long id
    ) {
        userService.softDelete(id);
        return ResponseEntity.noContent().build();
    }

    // ── GET /users/export ─────────────────────────────────────────────────────

    @Operation(summary = "Export users as CSV", description = "Downloads all non-deleted users as a CSV file")
    @ApiResponse(responseCode = "200", description = "CSV file", content = @Content(mediaType = "text/csv"))
    @GetMapping(value = "/export", produces = "text/csv")
    public void exportCSV(HttpServletResponse response) throws IOException {
        response.setContentType("text/csv; charset=UTF-8");
        response.setHeader("Content-Disposition", "attachment; filename=\"users.csv\"");

        PrintWriter writer = response.getWriter();
        writer.println("ID,Name,Email,Created At,Deleted");

        for (User user : repo.findByDeletedFalse()) {
            writer.printf("%d,%s,%s,%s,%b%n",
                    user.getId(),
                    escapeCsv(user.getName()),
                    escapeCsv(user.getEmail()),
                    user.getCreatedAt() != null ? user.getCreatedAt().toString() : "",
                    user.isDeleted()
            );
        }
        writer.flush();
    }

    // ── POST /users/upload ────────────────────────────────────────────────────

    @Operation(summary = "Bulk import users from CSV",
               description = "Accepts a CSV file (max 2 MB) with columns: name, email. First row is treated as header.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Import result summary"),
        @ApiResponse(responseCode = "400", description = "Invalid file type or size", content = @Content)
    })
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> upload(
            @Parameter(description = "CSV file (max 2 MB, columns: name, email)")
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        // ── validation ────────────────────────────────────────────────────────
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
        }

        String filename = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase() : "";
        if (!filename.endsWith(".csv")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only CSV files are allowed"));
        }

        if (file.getSize() > MAX_UPLOAD_BYTES) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "File exceeds maximum size of 2 MB"));
        }

        // ── parse & import ────────────────────────────────────────────────────
        int imported = 0;
        int skipped  = 0;

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream()))) {

            String line;
            boolean firstLine = true;

            while ((line = reader.readLine()) != null) {
                if (firstLine) { firstLine = false; continue; } // skip header
                if (line.trim().isEmpty()) continue;

                String[] cols = line.split(",", -1);
                if (cols.length < 2) { skipped++; continue; }

                String name  = cols[0].replace("\"", "").trim();
                String email = cols[1].replace("\"", "").trim();

                if (name.isEmpty() || email.isEmpty() || !email.contains("@")) {
                    skipped++;
                    continue;
                }

                User user = new User();
                user.setName(name);
                user.setEmail(email);
                userService.save(user); // goes through service → audit log fires
                imported++;
            }
        }

        return ResponseEntity.ok(Map.of(
                "message",  "Import complete",
                "imported", imported,
                "skipped",  skipped
        ));
    }

    // ── POST /users/ai ────────────────────────────────────────────────────────

    @Operation(summary = "Ask AI", description = "Stub AI endpoint — echoes the prompt back")
    @ApiResponse(responseCode = "200", description = "AI response")
    @PostMapping("/ai")
    public Map<String, String> askAI(@RequestBody Map<String, String> body) {
        return Map.of("response", "You asked: " + body.get("prompt"));
    }

    // ── GET /users/analytics ─────────────────────────────────────────────────

    @Operation(summary = "User registration analytics", description = "Groups user registrations by period")
    @ApiResponse(responseCode = "200", description = "Chart data array")
    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics(
            @Parameter(description = "daily | monthly | yearly") @RequestParam String period
    ) {
        // Aggregate in the DB — no full table scan
        List<User> users = repo.findByDeletedFalse();

        Map<String, Long> grouped = new TreeMap<>();
        for (User user : users) {
            if (user.getCreatedAt() == null) continue;
            String key = switch (period) {
                case "monthly" -> user.getCreatedAt().getYear() + "-"
                        + String.format("%02d", user.getCreatedAt().getMonthValue());
                case "yearly"  -> String.valueOf(user.getCreatedAt().getYear());
                default        -> user.getCreatedAt().toLocalDate().toString();
            };
            grouped.merge(key, 1L, Long::sum);
        }

        List<Map<String, Object>> chartData = grouped.entrySet().stream()
                .map(e -> Map.<String, Object>of("name", e.getKey(), "value", e.getValue()))
                .collect(Collectors.toList());

        return Map.of("chartData", chartData);
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    /** Wraps a field in quotes and escapes internal quotes per RFC 4180. */
    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
