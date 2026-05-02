package tn.esprit.medicare.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.medicare.model.dto.response.NotificationResponse;
import tn.esprit.medicare.model.entity.MedicalRecord;
import tn.esprit.medicare.model.entity.Notification;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.repository.NotificationRepository;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    // ── Read ─────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadForRole(String role) {
        return notificationRepository
                .findByTargetRoleAndIsReadFalseOrderByCreatedAtDesc(normalise(role))
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long countUnreadForRole(String role) {
        return notificationRepository.countByTargetRoleAndIsReadFalse(normalise(role));
    }

    // ── Update ────────────────────────────────────────────────────────────────

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + id));
        notification.setRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    // ── Create (internal — called by DossierService) ──────────────────────────

    /**
     * Creates a PROGRESSION_ALERT notification targeting DOCTOR whenever
     * a medical record's ML label resolves to "worsening".
     * This method is fire-and-forget from DossierService; exceptions are logged,
     * not propagated, so they never disrupt the visit-save transaction.
     */
    @Transactional
    public void createProgressionAlert(MedicalRecord record, Patient patient) {
        try {
            String patientName = (patient.getFirstName() + " " + patient.getLastName()).trim();
            Notification notification = Notification.builder()
                    .message("Patient " + patientName + " has been flagged as worsening")
                    .patientName(patientName)
                    .patientId(patient.getId())
                    .type("PROGRESSION_ALERT")
                    .targetRole("DOCTOR")
                    .build();

            notificationRepository.save(notification);
            log.info("Progression alert created for patient {} (record {})", patientName, record.getId());
        } catch (Exception e) {
            log.warn("Could not create progression alert for record {}: {}", record.getId(), e.getMessage());
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Resolves the current caller's primary role from the Spring Security context.
     * Strips the "ROLE_" prefix added by Spring, e.g. "ROLE_DOCTOR" → "DOCTOR".
     */
    public static String resolveCallerRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return "";
        }
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(a -> a.startsWith("ROLE_") ? a.substring(5) : a)
                .findFirst()
                .orElse("");
    }

    /** Strips the "ROLE_" prefix if the caller passes the raw Spring authority string. */
    private String normalise(String role) {
        if (role == null) return "";
        return role.startsWith("ROLE_") ? role.substring(5) : role;
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .message(n.getMessage())
                .patientName(n.getPatientName())
                .patientId(n.getPatientId())
                .type(n.getType())
                .isRead(n.isRead())
                .createdAt(n.getCreatedAt())
                .targetRole(n.getTargetRole())
                .build();
    }
}
