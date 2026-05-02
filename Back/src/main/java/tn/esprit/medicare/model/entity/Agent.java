package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;
import tn.esprit.medicare.model.enums.UserType;

import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "agents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Agent extends User {

    @Column(length = 50)
    private String department;

    @Column(length = 50)
    private String position;

    @Column(name = "employee_id", unique = true)
    private String employeeId;


    @PrePersist
    public void prePersist() {
        if (super.getUserType() == null) {
            super.setUserType(UserType.AGENT);
        }
    }
}