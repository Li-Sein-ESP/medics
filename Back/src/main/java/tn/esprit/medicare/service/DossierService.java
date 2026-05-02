package tn.esprit.medicare.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import tn.esprit.medicare.model.dto.request.DossierRequest;
import tn.esprit.medicare.model.dto.request.PredictRequest;
import tn.esprit.medicare.model.dto.response.DossierResponse;
import tn.esprit.medicare.model.dto.response.PredictResponse;
import tn.esprit.medicare.model.entity.Doctor;
import tn.esprit.medicare.model.entity.MedicalRecord;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.repository.DoctorRepository;
import tn.esprit.medicare.repository.MedicalRecordRepository;
import tn.esprit.medicare.repository.PatientRepository;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DossierService {

    @Value("${ml.api.url}")
    private String mlApiUrl;

    private final MedicalRecordRepository medicalRecordRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;

    // ── CRUD ──────────────────────────────────────────────────────────────────

    @Transactional
    public DossierResponse createVisit(DossierRequest request) {
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found: " + request.getPatientId()));

        Doctor doctor = null;
        if (request.getDoctorId() != null) {
            doctor = doctorRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new RuntimeException("Doctor not found: " + request.getDoctorId()));
        }

        MedicalRecord record = MedicalRecord.builder()
                .patient(patient)
                .doctor(doctor)
                .diagnosis(request.getDiagnosis() != null ? request.getDiagnosis() : "Visit record")
                .treatment(request.getTreatment())
                .prescription(request.getPrescription())
                .recordDate(request.getVisitDate() != null ? request.getVisitDate() : LocalDate.now())
                .visitDate(request.getVisitDate() != null ? request.getVisitDate() : LocalDate.now())
                .glucose(request.getGlucose())
                .systolicBp(request.getSystolicBp())
                .diastolicBp(request.getDiastolicBp())
                .bmi(request.getBmi())
                .cholesterol(request.getCholesterol())
                .creatinine(request.getCreatinine())
                .medicationAdherence(request.getMedicationAdherence())
                .symptomSeverity(request.getSymptomSeverity())
                .doctorNotes(request.getDoctorNotes())
                .build();

        MedicalRecord saved = medicalRecordRepository.save(record);

        // Auto-predict — never throws; logs warning if ML service unavailable
        tryAutoPredict(saved, patient);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DossierResponse> getAllVisits() {
        return medicalRecordRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DossierResponse> getVisitsByPatient(Long patientId) {
        return medicalRecordRepository.findByPatientIdOrderByRecordDateDesc(patientId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DossierResponse getVisitById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public DossierResponse updateVisit(Long id, DossierRequest request) {
        MedicalRecord record = findOrThrow(id);

        if (request.getDiagnosis() != null) record.setDiagnosis(request.getDiagnosis());
        if (request.getTreatment() != null) record.setTreatment(request.getTreatment());
        if (request.getPrescription() != null) record.setPrescription(request.getPrescription());
        if (request.getVisitDate() != null) {
            record.setVisitDate(request.getVisitDate());
            record.setRecordDate(request.getVisitDate());
        }
        if (request.getGlucose() != null) record.setGlucose(request.getGlucose());
        if (request.getSystolicBp() != null) record.setSystolicBp(request.getSystolicBp());
        if (request.getDiastolicBp() != null) record.setDiastolicBp(request.getDiastolicBp());
        if (request.getBmi() != null) record.setBmi(request.getBmi());
        if (request.getCholesterol() != null) record.setCholesterol(request.getCholesterol());
        if (request.getCreatinine() != null) record.setCreatinine(request.getCreatinine());
        if (request.getMedicationAdherence() != null) record.setMedicationAdherence(request.getMedicationAdherence());
        if (request.getSymptomSeverity() != null) record.setSymptomSeverity(request.getSymptomSeverity());
        if (request.getDoctorNotes() != null) record.setDoctorNotes(request.getDoctorNotes());

        return toResponse(medicalRecordRepository.save(record));
    }

    @Transactional
    public void deleteVisit(Long id) {
        if (!medicalRecordRepository.existsById(id)) {
            throw new RuntimeException("Visit not found: " + id);
        }
        medicalRecordRepository.deleteById(id);
    }

    // ── ML Predict (manual / explicit) ────────────────────────────────────────

    @Transactional
    public DossierResponse predict(Long id) {
        MedicalRecord record = findOrThrow(id);
        Patient patient = record.getPatient();

        PredictResponse prediction = callMlService(record, patient);
        if (prediction != null && prediction.getProgression() != null) {
            record.setProgressionLabel(prediction.getProgression());
            record.setProgressionConfidence(confidenceToJson(prediction));
            medicalRecordRepository.save(record);
            log.info("Prediction saved for record {}: {}", id, prediction.getProgression());
        }

        return toResponse(record);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Silently attempts an ML prediction right after a new record is persisted.
     * Any exception (ML service down, missing fields, etc.) is swallowed with a warning log.
     */
    private void tryAutoPredict(MedicalRecord record, Patient patient) {
        try {
            PredictResponse prediction = callMlService(record, patient);
            if (prediction != null && prediction.getProgression() != null) {
                record.setProgressionLabel(prediction.getProgression());
                record.setProgressionConfidence(confidenceToJson(prediction));
                medicalRecordRepository.save(record);
                log.info("Auto-prediction saved for record {}: {}", record.getId(), prediction.getProgression());

                // Fire a notification when the patient's condition is flagged as worsening
                if ("worsening".equalsIgnoreCase(prediction.getProgression())) {
                    notificationService.createProgressionAlert(record, patient);
                }
            }
        } catch (Exception e) {
            log.warn("Auto-prediction skipped for record {} — ML service unavailable: {}", record.getId(), e.getMessage());
        }
    }

    /**
     * Builds the PredictRequest from a MedicalRecord + Patient and calls the ML service.
     * Throws RuntimeException on network error (for explicit /predict calls).
     */
    private PredictResponse callMlService(MedicalRecord record, Patient patient) {
        // Derive age from birthDate
        Integer age = null;
        if (patient != null && patient.getBirthDate() != null) {
            age = Period.between(patient.getBirthDate(), LocalDate.now()).getYears();
        }

        // Derive visit number for this patient
        int visitNumber = medicalRecordRepository
                .findByPatientIdOrderByRecordDateDesc(patient != null ? patient.getId() : -1L).size();

        // Normalise gender to M/F
        String gender = "M";
        if (patient != null && patient.getGender() != null) {
            gender = patient.getGender().toUpperCase().startsWith("F") ? "F" : "M";
        }

        // Derive chronic condition from diagnosis via keyword matching
        String chronicCondition = deriveChronicCondition(record.getDiagnosis());

        PredictRequest payload = PredictRequest.builder()
                .age(age)
                .gender(gender)
                .chronicCondition(chronicCondition)
                .glucoseMgDl(record.getGlucose())
                .bloodPressureSystolic(record.getSystolicBp())
                .bloodPressureDiastolic(record.getDiastolicBp())
                .bmi(record.getBmi())
                .cholesterolMgDl(record.getCholesterol())
                .creatinineMgDl(record.getCreatinine())
                .medicationAdherence(record.getMedicationAdherence())
                .symptomSeverity(record.getSymptomSeverity())
                .visitNumber(visitNumber)
                .weightKg(null) // weight not yet stored on MedicalRecord
                .build();

        try {
            return restTemplate.postForObject(mlApiUrl + "/predict", payload, PredictResponse.class);
        } catch (RestClientException e) {
            throw new RuntimeException(
                    "ML prediction service is currently unavailable. " +
                    "Please ensure the Python FastAPI service is running on " + mlApiUrl, e);
        }
    }

    /**
     * Maps free-text diagnosis to one of the 5 chronic conditions the model was trained on.
     * Falls back to "Hypertension" when no keyword matches.
     */
    private String deriveChronicCondition(String diagnosis) {
        if (diagnosis == null) return "Hypertension";
        String d = diagnosis.toLowerCase();
        if (d.contains("diabetes"))                                              return "Diabetes Type 2";
        if (d.contains("asthma"))                                                return "Asthma";
        if (d.contains("heart"))                                                 return "Heart Disease";
        if (d.contains("kidney") || d.contains("renal") || d.contains("ckd"))   return "Chronic Kidney Disease";
        return "Hypertension";
    }

    /** Serialises the confidence map to a JSON string for storage. */
    private String confidenceToJson(PredictResponse prediction) {
        if (prediction.getConfidence() == null) return null;
        try {
            return objectMapper.writeValueAsString(prediction.getConfidence());
        } catch (JsonProcessingException e) {
            log.warn("Could not serialise confidence map: {}", e.getMessage());
            return null;
        }
    }

    private MedicalRecord findOrThrow(Long id) {
        return medicalRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visit record not found: " + id));
    }

    private DossierResponse toResponse(MedicalRecord r) {
        DossierResponse.DossierResponseBuilder builder = DossierResponse.builder()
                .id(r.getId())
                .diagnosis(r.getDiagnosis())
                .treatment(r.getTreatment())
                .prescription(r.getPrescription())
                .recordDate(r.getRecordDate())
                .visitDate(r.getVisitDate())
                .glucose(r.getGlucose())
                .systolicBp(r.getSystolicBp())
                .diastolicBp(r.getDiastolicBp())
                .bmi(r.getBmi())
                .cholesterol(r.getCholesterol())
                .creatinine(r.getCreatinine())
                .medicationAdherence(r.getMedicationAdherence())
                .symptomSeverity(r.getSymptomSeverity())
                .doctorNotes(r.getDoctorNotes())
                .progressionLabel(r.getProgressionLabel())
                .progressionConfidence(r.getProgressionConfidence())
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt());

        if (r.getPatient() != null) {
            builder.patientId(r.getPatient().getId())
                   .patientFirstName(r.getPatient().getFirstName())
                   .patientLastName(r.getPatient().getLastName());
        }

        if (r.getDoctor() != null) {
            builder.doctorId(r.getDoctor().getId())
                   .doctorFirstName(r.getDoctor().getFirstName())
                   .doctorLastName(r.getDoctor().getLastName())
                   .doctorSpecialization(r.getDoctor().getSpecialization());
        }

        return builder.build();
    }
}
