package tn.esprit.medicare.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAppointmentRequest {

 @NotNull(message = "Patient ID is required")
 private Long patientId;

 @NotNull(message = "Doctor ID is required")
 private Long doctorId;

 @NotNull(message = "Appointment date and time is required")
 private LocalDateTime appointmentDateTime;

 @NotBlank(message = "Reason is required")
 private String reason;

 private Integer durationMinutes = 30;

 private String notes;
}
