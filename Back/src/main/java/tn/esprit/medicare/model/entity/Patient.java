package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;
import tn.esprit.medicare.model.enums.UserType;

import java.time.LocalDate;

import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "patients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Patient extends User {

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(length = 10)
    private String gender;

    @Column(name = "emergency_contact", length = 20)
    private String emergencyContact;

    @Column(name = "medical_history", columnDefinition = "TEXT")
    private String medicalHistory;


    @PrePersist
    public void prePersist() {
        if (super.getUserType() == null) {
            super.setUserType(UserType.PATIENT);
        }
    }
}