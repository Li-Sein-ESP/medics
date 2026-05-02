package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "medical_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String diagnosis;

    @Column(columnDefinition = "TEXT")
    private String treatment;

    @Column(columnDefinition = "TEXT")
    private String prescription;

    @ElementCollection
    @CollectionTable(name = "medical_record_attachments", joinColumns = @JoinColumn(name = "record_id"))
    @Column(name = "attachment_url")
    private List<String> attachments;

    @Column(name = "record_date")
    private LocalDate recordDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ─── Structured visit / clinical data ────────────────────────────────────

    /** Specific date of this clinical visit (may differ from recordDate) */
    @Column(name = "visit_date")
    private LocalDate visitDate;

    /** Blood glucose level in mg/dL */
    @Column(name = "glucose")
    private Double glucose;

    /** Systolic blood pressure in mmHg */
    @Column(name = "systolic_bp")
    private Integer systolicBp;

    /** Diastolic blood pressure in mmHg */
    @Column(name = "diastolic_bp")
    private Integer diastolicBp;

    /** Body Mass Index */
    @Column(name = "bmi")
    private Double bmi;

    /** Total cholesterol in mg/dL */
    @Column(name = "cholesterol")
    private Double cholesterol;

    /** Serum creatinine in mg/dL */
    @Column(name = "creatinine")
    private Double creatinine;

    /** Medication adherence percentage (0–100) */
    @Column(name = "medication_adherence")
    private Integer medicationAdherence;

    /** Patient-reported symptom severity (1–10) */
    @Column(name = "symptom_severity")
    private Integer symptomSeverity;

    /** Free-text clinical notes by the doctor */
    @Column(name = "doctor_notes", columnDefinition = "TEXT")
    private String doctorNotes;

    /** ML-predicted progression label: improving / stable / worsening */
    @Column(name = "progression_label", length = 20)
    private String progressionLabel;

    /** ML confidence percentages stored as JSON, e.g. {"improving":40.2,"stable":35.1,"worsening":24.7} */
    @Column(name = "progression_confidence", columnDefinition = "TEXT")
    private String progressionConfidence;

    // ─────────────────────────────────────────────────────────────────────────

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (recordDate == null) {
            recordDate = LocalDate.now();
        }
        if (visitDate == null) {
            visitDate = recordDate;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
