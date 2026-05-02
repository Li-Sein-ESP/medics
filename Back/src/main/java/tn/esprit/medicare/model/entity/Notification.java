package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Human-readable alert message, e.g. "Patient Ahmed Ben Ali has been flagged as worsening" */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    /** Snapshot of the patient's full name at notification creation time */
    @Column(name = "patient_name", nullable = false)
    private String patientName;

    /** Reference to the patient — stored as a plain id to avoid cascading concerns */
    @Column(name = "patient_id", nullable = false)
    private Long patientId;

    /** Notification category — currently always "PROGRESSION_ALERT" */
    @Column(nullable = false, length = 50)
    private String type;

    /** False by default; flipped to true when the user clicks "Mark as read" */
    @Column(name = "is_read", nullable = false)
    @Builder.Default
    private boolean isRead = false;

    /** Timestamp set automatically on first persist */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * The role that should see this notification.
     * Accepted values: "DOCTOR" | "AGENT"
     */
    @Column(name = "target_role", nullable = false, length = 20)
    private String targetRole;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
