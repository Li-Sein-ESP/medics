package tn.esprit.medicare.controller.agent;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.dto.response.PatientMapDataResponse;
import tn.esprit.medicare.service.PatientMapService;

import java.util.List;

/**
 * Agent-facing controller for patient geographic data.
 *
 * Base URL: /api/v1/agent/patients
 *
 * Note on security: this path starts with /api/v1/ and does NOT match the
 * /api/agent/** rule in SecurityConfig, so it falls through to the catch-all
 * .anyRequest().authenticated(). The method-level @PreAuthorize then enforces
 * the AGENT role — no SecurityConfig changes required.
 */
@RestController
@RequestMapping("/api/v1/agent/patients")
@RequiredArgsConstructor
public class AgentPatientController {

    private final PatientMapService patientMapService;

    /**
     * GET /api/v1/agent/patients/map-data
     *
     * Returns the list of patients that have valid coordinates, each enriched
     * with their latest ML progression label and last visit date.
     * Used exclusively by the frontend Leaflet risk heatmap.
     */
    @GetMapping("/map-data")
    @PreAuthorize("hasRole('AGENT')")
    public ResponseEntity<ApiResponse<List<PatientMapDataResponse>>> getMapData() {
        return ResponseEntity.ok(ApiResponse.success(patientMapService.getMapData()));
    }
}
