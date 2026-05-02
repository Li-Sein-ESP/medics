package tn.esprit.medicare.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.medicare.model.entity.Doctor;

import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByEmail(String email);
    Optional<Doctor> findByUserName(String userName);
    Optional<Doctor> findByLicenseNumber(String licenseNumber);
    boolean existsByEmail(String email);
    boolean existsByUserName(String userName);
    boolean existsByLicenseNumber(String licenseNumber);
}