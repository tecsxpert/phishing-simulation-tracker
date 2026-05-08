package com.internship.phishingsimulator.aspect;

import com.internship.phishingsimulator.entity.AuditLog;
import com.internship.phishingsimulator.repository.AuditLogRepository;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Aspect
@Component
public class AuditAspect {

    private static final Logger log = LoggerFactory.getLogger(AuditAspect.class);

    private final AuditLogRepository auditRepo;

    public AuditAspect(AuditLogRepository auditRepo) {
        this.auditRepo = auditRepo;
    }

    @AfterReturning(
        pointcut = "execution(* com.internship.phishingsimulator.service.UserService.save(..))",
        returning = "result"
    )
    public void logCreate(Object result) {
        saveLog("CREATE", extractId(result));
    }

    @AfterReturning(
        pointcut = "execution(* com.internship.phishingsimulator.service.UserService.update(..))",
        returning = "result"
    )
    public void logUpdate(Object result) {
        saveLog("UPDATE", extractId(result));
    }

    @AfterReturning(
        pointcut = "execution(* com.internship.phishingsimulator.service.UserService.softDelete(..))"
    )
    public void logDelete(JoinPoint jp) {
        Object[] args = jp.getArgs();
        Long id = (args.length > 0 && args[0] instanceof Long l) ? l : null;
        saveLog("DELETE", id);
    }

    private Long extractId(Object result) {
        if (result instanceof com.internship.phishingsimulator.entity.User u) {
            return u.getId();
        }
        return null;
    }

    private void saveLog(String action, Long entityId) {
        if (entityId == null) {
            log.warn("Audit skipped — entityId is null for action: {}", action);
            return;
        }
        AuditLog entry = new AuditLog(action, "User", entityId, LocalDateTime.now());
        auditRepo.save(entry);
        log.debug("Audit saved: {} User#{}", action, entityId);
    }
}
