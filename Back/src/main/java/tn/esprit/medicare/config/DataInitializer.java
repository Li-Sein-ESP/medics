package tn.esprit.medicare.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import tn.esprit.medicare.model.entity.*;
import tn.esprit.medicare.model.enums.UserState;
import tn.esprit.medicare.model.enums.UserType;
import tn.esprit.medicare.repository.*;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AgentRepository     agentRepository;
    private final DoctorRepository    doctorRepository;
    private final PatientRepository   patientRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PasswordEncoder     passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        List<Doctor>  doctors  = seedDoctors();
        List<Patient> patients = seedPatients();
        seedRecords(doctors, patients);
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    private void seedAdmin() {
        if (agentRepository.existsByEmail("admin@medicare.com")) return;

        Agent admin = Agent.builder()
                .firstName("Admin")
                .lastName("User")
                .email("admin@medicare.com")
                .userName("admin")
                .password(passwordEncoder.encode("admin123"))
                .userType(UserType.AGENT)
                .state(UserState.ENABLED)
                .department("IT")
                .position("Administrator")
                .employeeId("ADMIN001")
                .build();
        agentRepository.save(admin);
        log.info("✅ Admin seeded: admin@medicare.com / admin123");
    }

    // ── Doctors ───────────────────────────────────────────────────────────────

    private List<Doctor> seedDoctors() {
        Doctor d1 = seedDoctor("Sarah",   "Martinez",  "sarah.martinez@medicare.com",  "dr.martinez",   "Cardiology",
                "LIC-CARD-001", "+1-555-0101", "15 years of experience in interventional cardiology and heart failure management.", 120.0);
        Doctor d2 = seedDoctor("James",   "Wilson",    "james.wilson@medicare.com",    "dr.wilson",     "Endocrinology",
                "LIC-ENDO-002", "+1-555-0102", "Specialist in diabetes, thyroid disorders, and metabolic diseases.", 95.0);
        Doctor d3 = seedDoctor("Amina",   "Benali",    "amina.benali@medicare.com",    "dr.benali",     "General Practice",
                "LIC-GP-003",   "+1-555-0103", "Broad expertise in chronic disease management and preventive care.", 75.0);
        return List.of(d1, d2, d3);
    }

    private Doctor seedDoctor(String first, String last, String email, String userName,
                               String spec, String license, String phone, String bio, Double fee) {
        if (doctorRepository.existsByEmail(email)) {
            return doctorRepository.findByEmail(email).orElseThrow();
        }
        Doctor d = Doctor.builder()
                .firstName(first)
                .lastName(last)
                .email(email)
                .userName(userName)
                .password(passwordEncoder.encode("doctor123"))
                .userType(UserType.DOCTOR)
                .state(UserState.ENABLED)
                .phoneNumber(phone)
                .specialization(spec)
                .licenseNumber(license)
                .biography(bio)
                .consultationFee(fee)
                .consultationHours("Mon-Fri 08:00-17:00")
                .build();
        Doctor saved = doctorRepository.save(d);
        log.info("✅ Doctor seeded: {} {}", first, last);
        return saved;
    }

    // ── Patients ──────────────────────────────────────────────────────────────

    private List<Patient> seedPatients() {
        Patient p1 = seedPatient("Mohammed", "El Amine", "mohammed.elamine@mail.com", "p.elamine",  "+213-555-0201",
                LocalDate.of(1978, 4, 15), "M", "Type 2 Diabetes, Hypertension");
        Patient p2 = seedPatient("Nour",     "Salah",    "nour.salah@mail.com",       "p.salah",    "+213-555-0202",
                LocalDate.of(1990, 8, 22), "F", "Asthma, Seasonal Allergies");
        Patient p3 = seedPatient("Karim",    "Boukhalfa","karim.boukhalfa@mail.com",  "p.boukhalfa","+213-555-0203",
                LocalDate.of(1965, 12, 3), "M", "Coronary Artery Disease, Hyperlipidemia");
        Patient p4 = seedPatient("Lina",     "Cherif",   "lina.cherif@mail.com",      "p.cherif",   "+213-555-0204",
                LocalDate.of(1985, 6, 18), "F", "Hypothyroidism, Obesity");
        Patient p5 = seedPatient("Yassine",  "Merad",    "yassine.merad@mail.com",    "p.merad",    "+213-555-0205",
                LocalDate.of(2000, 1, 30), "M", "No significant history");

        // Always patch coordinates (idempotent — only writes if latitude is null)
        patchCoordinates(p1, 36.8190, 10.1658); // Bab El Bhar
        patchCoordinates(p2, 36.8500, 10.2267); // Ariana
        patchCoordinates(p3, 36.7300, 10.0957); // Ben Arous
        patchCoordinates(p4, 36.8600, 10.3200); // La Marsa
        patchCoordinates(p5, 36.8100, 10.0800); // Manouba

        return List.of(p1, p2, p3, p4, p5);
    }

    private Patient seedPatient(String first, String last, String email, String userName,
                                 String phone, LocalDate dob, String gender, String history) {
        if (patientRepository.existsByEmail(email)) {
            return patientRepository.findByEmail(email).orElseThrow();
        }
        Patient p = Patient.builder()
                .firstName(first)
                .lastName(last)
                .email(email)
                .userName(userName)
                .password(passwordEncoder.encode("patient123"))
                .userType(UserType.PATIENT)
                .state(UserState.ENABLED)
                .phoneNumber(phone)
                .birthDate(dob)
                .gender(gender)
                .medicalHistory(history)
                .build();
        Patient saved = patientRepository.save(p);
        log.info("✅ Patient seeded: {} {}", first, last);
        return saved;
    }

    /**
     * Sets latitude and longitude on a patient only if they are not already present.
     * This makes the operation idempotent — safe to run on every application startup.
     */
    private void patchCoordinates(Patient patient, double lat, double lng) {
        if (patient.getLatitude() == null) {
            patient.setLatitude(lat);
            patient.setLongitude(lng);
            patientRepository.save(patient);
            log.info("📍 Coordinates patched for patient: {} {} ({}, {})",
                    patient.getFirstName(), patient.getLastName(), lat, lng);
        }
    }

    // ── Medical Records / Visit Dossiers ──────────────────────────────────────

    private void seedRecords(List<Doctor> doctors, List<Patient> patients) {
        if (medicalRecordRepository.count() > 0) return;

        Doctor cardio   = doctors.get(0); // Dr. Martinez – Cardiology
        Doctor endo     = doctors.get(1); // Dr. Wilson   – Endocrinology
        Doctor gp       = doctors.get(2); // Dr. Benali   – General Practice

        Patient moha    = patients.get(0); // Mohammed – Diabetes + Hypertension
        Patient nour    = patients.get(1); // Nour     – Asthma
        Patient karim   = patients.get(2); // Karim    – Coronary
        Patient lina    = patients.get(3); // Lina     – Thyroid
        Patient yassine = patients.get(4); // Yassine  – Healthy

        // ── Mohammed (3 visits — worsening trend) ─────────────────────────────
        save(moha, endo, "2024-08-10",
                "Type 2 Diabetes – initial assessment. HbA1c elevated. Starting Metformin.",
                "Metformin 500mg twice daily", "Metformin",
                142.0, 138, 88, 28.4, 215.0, 1.1, 65, 6,
                "Patient reports frequent thirst and fatigue. Diet counseling initiated.", "stable");

        save(moha, endo, "2024-10-20",
                "Diabetes follow-up. Glucose not well controlled. Increasing Metformin dose.",
                "Metformin 1000mg twice daily", "Metformin",
                178.0, 145, 94, 29.1, 228.0, 1.2, 50, 7,
                "Patient admits low adherence to diet. Stress at work mentioned. Dosage increased.", "worsening");

        save(moha, cardio, "2025-01-15",
                "Hypertension exacerbation. BP critically elevated. Adding ACE inhibitor.",
                "Lisinopril 10mg daily + Metformin 1000mg", "Lisinopril, Metformin",
                195.0, 162, 101, 30.2, 242.0, 1.4, 40, 9,
                "Urgent referral to cardiology. Risk of cardiovascular event high. Strict monitoring required.", "worsening");

        // ── Nour (2 visits — improving) ───────────────────────────────────────
        save(nour, gp, "2024-09-05",
                "Asthma exacerbation. Peak flow reduced. Inhaler technique reviewed.",
                "Salbutamol inhaler + Budesonide", "Salbutamol, Budesonide",
                88.0, 118, 76, 22.1, 170.0, 0.9, 80, 5,
                "Patient triggered by dust at home. Advised HEPA filter. Good response to inhaler.", "stable");

        save(nour, gp, "2025-02-10",
                "Asthma follow-up – significant improvement. Peak flow back to 90% predicted.",
                "Budesonide maintenance only", "Budesonide",
                84.0, 112, 72, 21.8, 162.0, 0.8, 95, 2,
                "Excellent adherence. Symptoms well controlled. Reduced to maintenance dose only.", "improving");

        // ── Karim (3 visits — stable then improving) ──────────────────────────
        save(karim, cardio, "2024-07-12",
                "Post-MI follow-up. LDL still elevated. Statin therapy adjusted.",
                "Atorvastatin 40mg + Aspirin 75mg", "Atorvastatin, Aspirin",
                96.0, 130, 82, 26.8, 198.0, 1.0, 75, 4,
                "Stress test performed — no ischemia detected. Continue current regimen.", "stable");

        save(karim, cardio, "2024-11-03",
                "Cardiology check – cholesterol well controlled. Aspirin therapy continued.",
                "Atorvastatin 20mg + Aspirin 75mg", "Atorvastatin, Aspirin",
                91.0, 124, 78, 26.3, 172.0, 0.9, 88, 3,
                "LDL at target. Reduced statin dose. Exercise tolerance improved. Good progress.", "improving");

        save(karim, cardio, "2025-03-01",
                "Annual cardiac review – excellent outcomes. Considering statin dose reduction.",
                "Atorvastatin 10mg + Aspirin 75mg", "Atorvastatin, Aspirin",
                88.0, 118, 74, 25.9, 155.0, 0.8, 92, 2,
                "Patient doing very well. Weight loss of 3 kg. Statin reduced. Continue lifestyle measures.", "improving");

        // ── Lina (2 visits — stable) ──────────────────────────────────────────
        save(lina, endo, "2024-06-20",
                "Hypothyroidism – TSH elevated. Levothyroxine dose increase.",
                "Levothyroxine 75µg daily", "Levothyroxine",
                92.0, 122, 80, 31.5, 188.0, 0.9, 70, 4,
                "Patient fatigued and gaining weight. TSH 8.2 mIU/L. Dose titrated up.", "stable");

        save(lina, endo, "2024-12-15",
                "Thyroid follow-up – TSH now within range. Weight stable.",
                "Levothyroxine 75µg daily", "Levothyroxine",
                89.0, 118, 76, 30.8, 180.0, 0.9, 85, 3,
                "TSH 2.1 mIU/L — excellent. Energy levels improved. Patient happy with progress.", "stable");

        // ── Yassine (1 visit — healthy baseline) ─────────────────────────────
        save(yassine, gp, "2025-01-05",
                "Annual health check – all values within normal range.",
                "No medications required", null,
                82.0, 110, 70, 21.2, 152.0, 0.8, 100, 1,
                "Young healthy patient. Advised regular exercise and balanced diet. Next check in 12 months.", "improving");

        log.info("✅ {} medical records seeded.", medicalRecordRepository.count());
    }

    private void save(Patient patient, Doctor doctor, String visitDateStr,
                      String diagnosis, String treatment, String prescription,
                      Double glucose, Integer systolicBp, Integer diastolicBp,
                      Double bmi, Double cholesterol, Double creatinine,
                      Integer adherence, Integer severity, String notes, String label) {

        LocalDate visitDate = LocalDate.parse(visitDateStr);

        MedicalRecord record = MedicalRecord.builder()
                .patient(patient)
                .doctor(doctor)
                .diagnosis(diagnosis)
                .treatment(treatment)
                .prescription(prescription)
                .recordDate(visitDate)
                .visitDate(visitDate)
                .glucose(glucose)
                .systolicBp(systolicBp)
                .diastolicBp(diastolicBp)
                .bmi(bmi)
                .cholesterol(cholesterol)
                .creatinine(creatinine)
                .medicationAdherence(adherence)
                .symptomSeverity(severity)
                .doctorNotes(notes)
                .progressionLabel(label)
                .build();

        medicalRecordRepository.save(record);
    }
}
