package tn.esprit.medicare.model.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DossierRequest {

    @NotNull(message = "Patient ID is required")
    private Long patientId;

    private Long doctorId;

    private Long appointmentId;

    /** Clinical visit date; defaults to today if null */
    private LocalDate visitDate;

    /** Diagnosis text (reused from existing MedicalRecord) */
    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String treatment;

    private String prescription;

    // ── Clinical metrics ──────────────────────────────────────────────────────

    @DecimalMin(value = "0.0", message = "Glucose must be non-negative")
    @DecimalMax(value = "1000.0", message = "Glucose value seems too high")
    private Double glucose;

    @Min(value = 40, message = "Systolic BP must be at least 40")
    @Max(value = 300, message = "Systolic BP must be at most 300")
    private Integer systolicBp;

    @Min(value = 20, message = "Diastolic BP must be at least 20")
    @Max(value = 200, message = "Diastolic BP must be at most 200")
    private Integer diastolicBp;

    @DecimalMin(value = "5.0", message = "BMI must be at least 5")
    @DecimalMax(value = "100.0", message = "BMI must be at most 100")
    private Double bmi;

    @DecimalMin(value = "0.0", message = "Cholesterol must be non-negative")
    @DecimalMax(value = "2000.0", message = "Cholesterol value seems too high")
    private Double cholesterol;

    @DecimalMin(value = "0.0", message = "Creatinine must be non-negative")
    @DecimalMax(value = "50.0", message = "Creatinine value seems too high")
    private Double creatinine;

    @Min(value = 0, message = "Medication adherence must be between 0 and 100")
    @Max(value = 100, message = "Medication adherence must be between 0 and 100")
    private Integer medicationAdherence;

    @Min(value = 1, message = "Symptom severity must be between 1 and 10")
    @Max(value = 10, message = "Symptom severity must be between 1 and 10")
    private Integer symptomSeverity;

    /** Free-text doctor notes */
    private String doctorNotes;
}
