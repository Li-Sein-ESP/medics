package tn.esprit.medicare.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.medicare.model.dto.response.PatientMapDataResponse;
import tn.esprit.medicare.model.entity.MedicalRecord;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.repository.MedicalRecordRepository;
import tn.esprit.medicare.repository.PatientRepository;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Assembles the map-ready projection for each patient.
 * Follows the same flat-service pattern as DossierService and AppointmentService.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PatientMapService {

    private final PatientRepository patientRepository;
    private final MedicalRecordRepository medicalRecordRepository;

    /**
     * Returns one {@link PatientMapDataResponse} per patient that has valid coordinates.
     * Patients whose latitude or longitude is null are silently excluded — they cannot
     * be placed on the map and would cause Leaflet errors.
     */
    @Transactional(readOnly = true)
    public List<PatientMapDataResponse> getMapData() {
        return patientRepository.findAll().stream()
                .filter(p -> p.getLatitude() != null && p.getLongitude() != null)
                .map(this::toMapResponse)
                .collect(Collectors.toList());
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private PatientMapDataResponse toMapResponse(Patient patient) {
        List<MedicalRecord> records =
                medicalRecordRepository.findByPatientIdOrderByRecordDateDesc(patient.getId());

        String progressionLabel = "unknown";
        java.time.LocalDate lastVisitDate = null;

        if (!records.isEmpty()) {
            MedicalRecord latest = records.get(0);
            lastVisitDate = latest.getRecordDate();
            String label = latest.getProgressionLabel();
            if (label != null && !label.isBlank()) {
                progressionLabel = label.toLowerCase();
            }
        }

        return PatientMapDataResponse.builder()
                .patientId(patient.getId())
                .patientName((patient.getFirstName() + " " + patient.getLastName()).trim())
                .latitude(patient.getLatitude())
                .longitude(patient.getLongitude())
                .latestProgressionLabel(progressionLabel)
                .lastVisitDate(lastVisitDate)
                .build();
    }
}
