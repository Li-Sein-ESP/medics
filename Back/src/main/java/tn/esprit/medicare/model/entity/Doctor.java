package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;
import tn.esprit.medicare.model.enums.UserType;

import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "doctors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Doctor extends User {

    @Column(length = 100)
    private String specialization;

    @Column(name = "license_number", unique = true)
    private String licenseNumber;

    @Column(columnDefinition = "TEXT")
    private String biography;

    @Column(name = "consultation_hours", length = 100)
    private String consultationHours;

    @Column
    private Double consultationFee;


    @PrePersist
    public void prePersist() {
        if (super.getUserType() == null) {
            super.setUserType(UserType.DOCTOR);
        }
    }
}