package tn.esprit.medicare.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import tn.esprit.medicare.model.entity.MedicalRecord;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findByPatientId(Long patientId);
    List<MedicalRecord> findByDoctorId(Long doctorId);
    List<MedicalRecord> findByRecordDateBetween(LocalDate start, LocalDate end);
    List<MedicalRecord> findByPatientIdOrderByRecordDateDesc(Long patientId);
}
