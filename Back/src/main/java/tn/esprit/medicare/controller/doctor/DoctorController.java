package tn.esprit.medicare.controller.doctor;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.entity.Doctor;
import tn.esprit.medicare.repository.DoctorRepository;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorRepository doctorRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('AGENT', 'PATIENT')")
    public ResponseEntity<ApiResponse<List<Doctor>>> getAllDoctors() {
        return ResponseEntity.ok(ApiResponse.success(doctorRepository.findAll()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'PATIENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<Doctor>> getDoctorById(@PathVariable Long id) {
        Optional<Doctor> doctor = doctorRepository.findById(id);
        if (doctor.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success(doctor.get()));
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Doctor>> updateDoctor(@PathVariable Long id, @RequestBody Doctor doctorDetails) {
        Optional<Doctor> optionalDoctor = doctorRepository.findById(id);
        if (optionalDoctor.isPresent()) {
            Doctor doctor = optionalDoctor.get();
            doctor.setFirstName(doctorDetails.getFirstName());
            doctor.setLastName(doctorDetails.getLastName());
            doctor.setPhoneNumber(doctorDetails.getPhoneNumber());
            doctor.setSpecialization(doctorDetails.getSpecialization());
            doctor.setConsultationFee(doctorDetails.getConsultationFee());
            return ResponseEntity.ok(ApiResponse.success("Doctor updated", doctorRepository.save(doctor)));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<Void>> deleteDoctor(@PathVariable Long id) {
        doctorRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Doctor deleted", null));
    }
}
