package tn.esprit.medicare.controller.patient;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.repository.PatientRepository;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientRepository patientRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<List<Patient>>> getAllPatients() {
        return ResponseEntity.ok(ApiResponse.success(patientRepository.findAll()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<Patient>> getPatientById(@PathVariable Long id) {
        Optional<Patient> patient = patientRepository.findById(id);
        if (patient.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success(patient.get()));
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Patient>> updatePatient(@PathVariable Long id, @RequestBody Patient patientDetails) {
        Optional<Patient> optionalPatient = patientRepository.findById(id);
        if (optionalPatient.isPresent()) {
            Patient patient = optionalPatient.get();
            patient.setFirstName(patientDetails.getFirstName());
            patient.setLastName(patientDetails.getLastName());
            patient.setPhoneNumber(patientDetails.getPhoneNumber());
            patient.setAddress(patientDetails.getAddress());
            patient.setBirthDate(patientDetails.getBirthDate());
            patient.setGender(patientDetails.getGender());
            patient.setMedicalHistory(patientDetails.getMedicalHistory());
            patient.setEmergencyContact(patientDetails.getEmergencyContact());
            return ResponseEntity.ok(ApiResponse.success("Patient updated", patientRepository.save(patient)));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deletePatient(@PathVariable Long id) {
        patientRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Patient deleted", null));
    }
}
