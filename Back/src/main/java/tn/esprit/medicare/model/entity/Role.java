package tn.esprit.medicare.model.entity;

import jakarta.persistence.*;
import lombok.*;
import tn.esprit.medicare.model.enums.UserType;

@Entity
@Table(name = "roles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, length = 50)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;
}