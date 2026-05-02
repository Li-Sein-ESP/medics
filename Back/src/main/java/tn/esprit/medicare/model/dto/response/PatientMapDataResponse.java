package tn.esprit.medicare.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Lightweight projection returned by GET /api/v1/agent/patients/map-data.
 * Contains only the fields the Leaflet heatmap needs — no sensitive clinical data.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientMapDataResponse {

    private Long patientId;

    /** Full name snapshot: firstName + " " + lastName */
    private String patientName;

    private Double latitude;
    private Double longitude;

    /**
     * Progression label from the patient's most recent MedicalRecord.
     * One of: "improving" | "stable" | "worsening" | "unknown"
     */
    private String latestProgressionLabel;

    /** RecordDate of the most recent visit — null if the patient has no records yet. */
    private LocalDate lastVisitDate;
}
