package tn.esprit.medicare.model.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {

    private Long id;
    private String message;
    private String patientName;
    private Long patientId;
    private String type;
    private boolean isRead;
    private LocalDateTime createdAt;
    private String targetRole;
}
