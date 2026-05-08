package com.internship.phishingsimulator.repository;

import com.internship.phishingsimulator.entity.User;
import com.internship.phishingsimulator.dto.DailyStatsDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    // ── counts (no row loading) ───────────────────────────────────────────────

    long countByDeletedFalse();
    long countByDeletedTrue();

    // ── simple list queries ───────────────────────────────────────────────────

    List<User> findByDeletedFalse();

    // ── paginated queries (no filters) ───────────────────────────────────────

    Page<User> findByDeletedFalseOrderByIdAsc(Pageable pageable);
    Page<User> findByDeletedTrueOrderByIdAsc(Pageable pageable);

    // ── paginated with filters: active OR deleted ─────────────────────────────

    /**
     * Filters by deleted flag + optional search text + optional date range.
     * OR conditions are wrapped in parentheses to avoid precedence bugs.
     */
    @Query("""
        SELECT u FROM User u
        WHERE u.deleted = :deleted
          AND (:q IS NULL
               OR LOWER(u.name)  LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:from IS NULL OR u.createdAt >= :from)
          AND (:to   IS NULL OR u.createdAt <= :to)
        ORDER BY u.id ASC
        """)
    Page<User> findFiltered(
            @Param("deleted") boolean deleted,
            @Param("q")       String q,
            @Param("from")    LocalDateTime from,
            @Param("to")      LocalDateTime to,
            Pageable pageable
    );

    // ── paginated with filters: ALL statuses (no deleted filter) ─────────────

    @Query("""
        SELECT u FROM User u
        WHERE (:q IS NULL
               OR LOWER(u.name)  LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:from IS NULL OR u.createdAt >= :from)
          AND (:to   IS NULL OR u.createdAt <= :to)
        ORDER BY u.id ASC
        """)
    Page<User> findFilteredAll(
            @Param("q")    String q,
            @Param("from") LocalDateTime from,
            @Param("to")   LocalDateTime to,
            Pageable pageable
    );

    // ── search (used by GET /users/search) ────────────────────────────────────

    @Query("""
        SELECT u FROM User u
        WHERE u.deleted = false
          AND (LOWER(u.name)  LIKE LOWER(CONCAT('%', :q, '%'))
            OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY u.id ASC
        """)
    List<User> searchActive(@Param("q") String q);

    // ── analytics ─────────────────────────────────────────────────────────────

    @Query("""
        SELECT new com.internship.phishingsimulator.dto.DailyStatsDTO(
            FUNCTION('DATE', u.createdAt),
            COUNT(u)
        )
        FROM User u
        WHERE u.deleted = false
        GROUP BY FUNCTION('DATE', u.createdAt)
        ORDER BY FUNCTION('DATE', u.createdAt)
        """)
    List<DailyStatsDTO> getDailyStats();
}
