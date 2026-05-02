package tn.esprit.medicare.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.esprit.medicare.model.dto.request.CreateAppointmentRequest;
import tn.esprit.medicare.model.entity.Appointment;
import tn.esprit.medicare.model.entity.Doctor;
import tn.esprit.medicare.model.entity.Patient;
import tn.esprit.medicare.model.enums.AppointmentStatus;
import tn.esprit.medicare.repository.AppointmentRepository;
import tn.esprit.medicare.repository.DoctorRepository;
import tn.esprit.medicare.repository.PatientRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

 private final AppointmentRepository appointmentRepository;
 private final PatientRepository patientRepository;
 private final DoctorRepository doctorRepository;

 @Transactional
 public Appointment createAppointment(CreateAppointmentRequest request) {
 Patient patient = patientRepository.findById(request.getPatientId())
 .orElseThrow(() -> new RuntimeException("Patient not found"));

 Doctor doctor = doctorRepository.findById(request.getDoctorId())
 .orElseThrow(() -> new RuntimeException("Doctor not found"));

 // Check for conflicts
 if (hasConflict(request.getDoctorId(), request.getAppointmentDateTime(),
 request.getDurationMinutes() != null ? request.getDurationMinutes() : 30, null)) {
 throw new RuntimeException("Doctor has a conflicting appointment");
 }

 Appointment appointment = Appointment.builder()
 .patient(patient)
 .doctor(doctor)
 .appointmentDateTime(request.getAppointmentDateTime())
 .reason(request.getReason())
 .durationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 30)
 .notes(request.getNotes())
 .status(AppointmentStatus.PENDING)
 .build();

 return appointmentRepository.save(appointment);
 }

 @Transactional(readOnly = true)
 public List<Appointment> getAllAppointments() {
 return appointmentRepository.findAll();
 }

 @Transactional(readOnly = true)
 public Appointment getAppointmentById(Long id) {
 return appointmentRepository.findById(id)
 .orElseThrow(() -> new RuntimeException("Appointment not found"));
 }

 @Transactional(readOnly = true)
 public List<Appointment> getAppointmentsByPatient(Long patientId) {
 return appointmentRepository.findByPatientId(patientId);
 }

 @Transactional(readOnly = true)
 public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
 return appointmentRepository.findByDoctorId(doctorId);
 }

 @Transactional(readOnly = true)
 public List<Appointment> getAppointmentsByDateRange(LocalDateTime start, LocalDateTime end) {
 return appointmentRepository.findByAppointmentDateTimeBetween(start, end);
 }

 @Transactional
 public Appointment updateAppointment(Long id, CreateAppointmentRequest request) {
 Appointment appointment = getAppointmentById(id);

 // Check for conflicts (excluding current appointment)
 if (hasConflict(request.getDoctorId(), request.getAppointmentDateTime(),
 request.getDurationMinutes() != null ? request.getDurationMinutes() : 30, id)) {
 throw new RuntimeException("Doctor has a conflicting appointment");
 }

 appointment.setAppointmentDateTime(request.getAppointmentDateTime());
 appointment.setReason(request.getReason());
 appointment.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 30);
 appointment.setNotes(request.getNotes());

 return appointmentRepository.save(appointment);
 }

 @Transactional
 public void cancelAppointment(Long id) {
 Appointment appointment = getAppointmentById(id);
 appointment.setStatus(AppointmentStatus.CANCELLED);
 appointmentRepository.save(appointment);
 }

 @Transactional
 public void completeAppointment(Long id) {
 Appointment appointment = getAppointmentById(id);
 appointment.setStatus(AppointmentStatus.COMPLETED);
 appointmentRepository.save(appointment);
 }

 @Transactional
 public void confirmAppointment(Long id) {
 Appointment appointment = getAppointmentById(id);
 appointment.setStatus(AppointmentStatus.CONFIRMED);
 appointmentRepository.save(appointment);
 }

 private boolean hasConflict(Long doctorId, LocalDateTime dateTime, int durationMinutes, Long excludeId) {
 LocalDateTime endTime = dateTime.plusMinutes(durationMinutes);

 List<Appointment> doctorAppointments = appointmentRepository.findByDoctorId(doctorId);

 return doctorAppointments.stream()
 .filter(apt -> !apt.getId().equals(excludeId))
 .filter(apt -> apt.getStatus() != AppointmentStatus.CANCELLED)
 .anyMatch(apt -> {
 LocalDateTime aptStart = apt.getAppointmentDateTime();
 LocalDateTime aptEnd = aptStart.plusMinutes(apt.getDurationMinutes());
 return dateTime.isBefore(aptEnd) && endTime.isAfter(aptStart);
 });
 }
}
