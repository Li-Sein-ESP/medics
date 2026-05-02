package tn.esprit.medicare.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tn.esprit.medicare.model.dto.response.ApiResponse;
import tn.esprit.medicare.model.dto.response.NotificationResponse;
import tn.esprit.medicare.service.NotificationService;

import java.util.List;

/**
 * Notification REST Controller.
 * Base URL: /api/v1/notifications
 *
 * This path does not match any of the role-restricted prefixes in SecurityConfig
 * (/api/agent/**, /api/doctor/**, /api/patient/**) and therefore falls through
 * to the catch-all .anyRequest().authenticated() rule — no security config changes
 * are needed.
 *
 * The caller's role is resolved at runtime from the JWT principal so that each
 * authenticated user sees only the notifications targeted at their role.
 */
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * GET /api/v1/notifications
     * Returns all unread notifications for the logged-in user's role.
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUnread() {
        String role = NotificationService.resolveCallerRole();
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUnreadForRole(role)));
    }

    /**
     * PUT /api/v1/notifications/{id}/read
     * Marks a single notification as read.
     */
    @PutMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<NotificationResponse>> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(
                ApiResponse.success("Notification marked as read", notificationService.markAsRead(id)));
    }

    /**
     * GET /api/v1/notifications/count
     * Returns the count of unread notifications for the logged-in user's role.
     * Used by the frontend bell for lightweight 30-second polling.
     */
    @GetMapping("/count")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Long>> countUnread() {
        String role = NotificationService.resolveCallerRole();
        return ResponseEntity.ok(ApiResponse.success(notificationService.countUnreadForRole(role)));
    }
}
