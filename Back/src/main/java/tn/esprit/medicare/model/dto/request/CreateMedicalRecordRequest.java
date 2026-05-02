package tn.esprit.medicare.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMedicalRecordRequest {

 @NotNull(message = "Patient ID is required")
 private Long patientId;

 private Long doctorId;

 private Long appointmentId;

 @NotBlank(message = "Diagnosis is required")
 private String diagnosis;

 private String treatment;

 private String prescription;

 private List<String> attachments;

 private LocalDate recordDate;
}
