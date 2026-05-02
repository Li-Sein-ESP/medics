package tn.esprit.medicare.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.esprit.medicare.model.dto.request.DossierRequest;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.dto.response.DossierResponse;
import tn.esprit.medicare.service.DossierService;

import java.util.List;

/**
 * Dossier (Gestion des Dossiers) REST Controller.
 * Base URL: /api/v1/doctor/medical-records
 *
 * Coexists alongside the legacy /api/records controller — neither is modified.
 */
@RestController
@RequestMapping("/api/v1/doctor/medical-records")
@RequiredArgsConstructor
public class DossierController {

    private final DossierService dossierService;

    // ── Create ────────────────────────────────────────────────────────────────

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<DossierResponse>> createVisit(
            @Valid @RequestBody DossierRequest request) {
        DossierResponse response = dossierService.createVisit(request);
        return ResponseEntity.ok(ApiResponse.success("Visit created successfully", response));
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    @GetMapping
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<List<DossierResponse>>> getAllVisits() {
        return ResponseEntity.ok(ApiResponse.success(dossierService.getAllVisits()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<DossierResponse>> getVisitById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(dossierService.getVisitById(id)));
    }

    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR', 'PATIENT')")
    public ResponseEntity<ApiResponse<List<DossierResponse>>> getVisitsByPatient(
            @PathVariable Long patientId) {
        return ResponseEntity.ok(ApiResponse.success(dossierService.getVisitsByPatient(patientId)));
    }

    // ── Update ────────────────────────────────────────────────────────────────

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<DossierResponse>> updateVisit(
            @PathVariable Long id,
            @Valid @RequestBody DossierRequest request) {
        DossierResponse response = dossierService.updateVisit(id, request);
        return ResponseEntity.ok(ApiResponse.success("Visit updated successfully", response));
    }

    // ── Delete ────────────────────────────────────────────────────────────────

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<Void>> deleteVisit(@PathVariable Long id) {
        dossierService.deleteVisit(id);
        return ResponseEntity.ok(ApiResponse.success("Visit deleted successfully", null));
    }

    // ── ML Predict ────────────────────────────────────────────────────────────

    @PostMapping("/{id}/predict")
    @PreAuthorize("hasAnyRole('AGENT', 'DOCTOR')")
    public ResponseEntity<ApiResponse<DossierResponse>> predict(@PathVariable Long id) {
        try {
            DossierResponse response = dossierService.predict(id);
            return ResponseEntity.ok(ApiResponse.success("Prediction completed", response));
        } catch (RuntimeException e) {
            if (e.getMessage() != null && e.getMessage().contains("unavailable")) {
                return ResponseEntity.status(503)
                        .body(ApiResponse.error(503, e.getMessage()));
            }
            throw e;
        }
    }
}
