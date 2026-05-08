package com.internship.phishingsimulator.service;

import com.internship.phishingsimulator.entity.User;
import com.internship.phishingsimulator.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserService {

    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    /** CREATE — AuditAspect intercepts this */
    public User save(User user) {
        user.setDeleted(false);
        user.setCreatedAt(LocalDateTime.now());
        return repo.save(user);
    }

    /** UPDATE — AuditAspect intercepts this */
    public User update(Long id, User payload) {
        User user = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setName(payload.getName());
        user.setEmail(payload.getEmail());
        return repo.save(user);
    }

    /** SOFT DELETE — AuditAspect intercepts this */
    public void softDelete(Long id) {
        User user = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found: " + id));
        user.setDeleted(true);
        repo.save(user);
    }

    /**
     * Paginated list — all filtering and sorting pushed to the DB.
     * No full table scan; uses idx_users_deleted_created and idx_users_name_lower.
     */
    public Page<User> findAll(int page, int size, String q, String status,
                              String fromDate, String toDate) {

        PageRequest pageable = PageRequest.of(page, size);

        boolean hasQuery = q != null && !q.isBlank();
        boolean hasFrom  = fromDate != null && !fromDate.isBlank();
        boolean hasTo    = toDate   != null && !toDate.isBlank();

        LocalDateTime from = hasFrom ? LocalDate.parse(fromDate).atStartOfDay()       : null;
        LocalDateTime to   = hasTo   ? LocalDate.parse(toDate).atTime(23, 59, 59)     : null;

        // When no filters at all, use the simple indexed query
        if (!hasQuery && !hasFrom && !hasTo) {
            boolean showDeleted = "deleted".equalsIgnoreCase(status);
            if ("all".equalsIgnoreCase(status) || (status == null || status.isBlank())) {
                // "All" with no other filters — show active only by default
                return repo.findByDeletedFalseOrderByIdAsc(pageable);
            }
            return showDeleted
                    ? repo.findByDeletedTrueOrderByIdAsc(pageable)
                    : repo.findByDeletedFalseOrderByIdAsc(pageable);
        }

        // With text/date filters, pick the right query based on status
        boolean isAll     = status == null || status.isBlank() || "all".equalsIgnoreCase(status);
        boolean isDeleted = "deleted".equalsIgnoreCase(status);

        if (isAll) {
            return repo.findFilteredAll(hasQuery ? q : null, from, to, pageable);
        }
        return repo.findFiltered(isDeleted, hasQuery ? q : null, from, to, pageable);
    }

    /** Used by GET /users/search */
    public List<User> search(String q) {
        if (q == null || q.isBlank()) return repo.findByDeletedFalse();
        return repo.searchActive(q);
    }
}
