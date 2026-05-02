package tn.esprit.medicare.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import tn.esprit.medicare.model.dto.request.LoginRequest;
import tn.esprit.medicare.model.dto.request.RegisterRequest;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.dto.response.JwtResponse;
import tn.esprit.medicare.model.enums.UserState;
import tn.esprit.medicare.model.enums.UserType;
import tn.esprit.medicare.model.entity.Agent;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.model.entity.Doctor;
import tn.esprit.medicare.repository.AgentRepository;
import tn.esprit.medicare.repository.PatientRepository;
import tn.esprit.medicare.repository.DoctorRepository;
import tn.esprit.medicare.security.JwtUtils;
import tn.esprit.medicare.security.UserPrincipal;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AgentRepository agentRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<JwtResponse>> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateToken(authentication);

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

        JwtResponse response = JwtResponse.build(
                jwt,
                userPrincipal.getId(),
                userPrincipal.getEmail(),
                userPrincipal.getUserType(),
                userPrincipal.getFirstName(),
                userPrincipal.getLastName()
        );

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/register/patient")
    public ResponseEntity<ApiResponse<Patient>> registerPatient(@Valid @RequestBody RegisterRequest request) {
        if (patientRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "Email already exists"));
        }

        Patient patient = Patient.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .userName(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .userType(UserType.PATIENT)
                .state(UserState.ENABLED)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        patientRepository.save(patient);
        return ResponseEntity.ok(ApiResponse.success("Patient registered successfully", patient));
    }

    @PostMapping("/register/doctor")
    public ResponseEntity<ApiResponse<Doctor>> registerDoctor(@Valid @RequestBody RegisterRequest request) {
        if (doctorRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "Email already exists"));
        }

        Doctor doctor = Doctor.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .userName(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .userType(UserType.DOCTOR)
                .state(UserState.ENABLED)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        doctorRepository.save(doctor);
        return ResponseEntity.ok(ApiResponse.success("Doctor registered successfully", doctor));
    }

    @PostMapping("/register/agent")
    public ResponseEntity<ApiResponse<Agent>> registerAgent(@Valid @RequestBody RegisterRequest request) {
        if (agentRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "Email already exists"));
        }

        Agent agent = Agent.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .userName(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .address(request.getAddress())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .userType(UserType.AGENT)
                .state(UserState.ENABLED)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        agentRepository.save(agent);
        return ResponseEntity.ok(ApiResponse.success("Agent registered successfully", agent));
    }
}