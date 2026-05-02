package tn.esprit.medicare.model.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PredictRequest {

    /** Patient age in years */
    private Integer age;

    /** Patient gender: "M" or "F" */
    private String gender;

    /** Chronic condition label matching the model's LabelEncoder */
    @JsonProperty("chronic_condition")
    private String chronicCondition;

    /** Blood glucose level in mg/dL */
    @JsonProperty("glucose_mg_dl")
    private Double glucoseMgDl;

    /** Systolic blood pressure in mmHg */
    @JsonProperty("blood_pressure_systolic")
    private Integer bloodPressureSystolic;

    /** Diastolic blood pressure in mmHg */
    @JsonProperty("blood_pressure_diastolic")
    private Integer bloodPressureDiastolic;

    /** Body Mass Index */
    private Double bmi;

    /** Total cholesterol in mg/dL */
    @JsonProperty("cholesterol_mg_dl")
    private Double cholesterolMgDl;

    /** Serum creatinine in mg/dL */
    @JsonProperty("creatinine_mg_dl")
    private Double creatinineMgDl;

    /** Medication adherence percentage (0–100) */
    @JsonProperty("medication_adherence")
    private Integer medicationAdherence;

    /** Patient-reported symptom severity (1–10) */
    @JsonProperty("symptom_severity")
    private Integer symptomSeverity;

    /** Sequential visit number for this patient */
    @JsonProperty("visit_number")
    private Integer visitNumber;

    /** Patient weight in kg */
    @JsonProperty("weight_kg")
    private Double weightKg;
}
