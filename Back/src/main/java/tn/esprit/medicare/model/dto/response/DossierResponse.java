package tn.esprit.medicare.model.dto.response;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DossierResponse {

    private Long id;

    // ── Patient summary ───────────────────────────────────────────────────────
    private Long patientId;
    private String patientFirstName;
    private String patientLastName;

    // ── Doctor summary ────────────────────────────────────────────────────────
    private Long doctorId;
    private String doctorFirstName;
    private String doctorLastName;
    private String doctorSpecialization;

    // ── Classic record fields ─────────────────────────────────────────────────
    private String diagnosis;
    private String treatment;
    private String prescription;

    private LocalDate recordDate;
    private LocalDate visitDate;

    // ── Clinical metrics ──────────────────────────────────────────────────────
    private Double glucose;
    private Integer systolicBp;
    private Integer diastolicBp;
    private Double bmi;
    private Double cholesterol;
    private Double creatinine;
    private Integer medicationAdherence;
    private Integer symptomSeverity;
    private String doctorNotes;

    // ── ML prediction ─────────────────────────────────────────────────────────
    private String progressionLabel;
    /** JSON string: {"improving":40.2,"stable":35.1,"worsening":24.7} */
    private String progressionConfidence;

    // ── Audit ─────────────────────────────────────────────────────────────────
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
