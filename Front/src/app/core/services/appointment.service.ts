import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Appointment {
 id: number;
 patient: any;
 doctor: any;
 appointmentDateTime: string;
 reason: string;
 durationMinutes: number;
 notes: string;
 status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';
 createdAt?: string;
 updatedAt?: string;
}

export interface CreateAppointmentRequest {
 patientId: number;
 doctorId: number;
 appointmentDateTime: string;
 reason: string;
 durationMinutes?: number;
 notes?: string;
}

export interface ApiResponse<T> {
 status: number;
 message: string;
 data: T;
}

@Injectable({
 providedIn: 'root'
})
export class AppointmentService {
 private apiUrl = environment.apiUrl;

 constructor(private http: HttpClient) {}

 createAppointment(request: CreateAppointmentRequest): Observable<ApiResponse<Appointment>> {
 return this.http.post<ApiResponse<Appointment>>(`${this.apiUrl}/appointments`, request);
 }

 getAllAppointments(): Observable<ApiResponse<Appointment[]>> {
 return this.http.get<ApiResponse<Appointment[]>>(`${this.apiUrl}/appointments`);
 }

 getAppointmentById(id: number): Observable<ApiResponse<Appointment>> {
 return this.http.get<ApiResponse<Appointment>>(`${this.apiUrl}/appointments/${id}`);
 }

 getAppointmentsByPatient(patientId: number): Observable<ApiResponse<Appointment[]>> {
 return this.http.get<ApiResponse<Appointment[]>>(`${this.apiUrl}/appointments/patient/${patientId}`);
 }

 getAppointmentsByDoctor(doctorId: number): Observable<ApiResponse<Appointment[]>> {
 return this.http.get<ApiResponse<Appointment[]>>(`${this.apiUrl}/appointments/doctor/${doctorId}`);
 }

 getAppointmentsByDateRange(start: string, end: string): Observable<ApiResponse<Appointment[]>> {
 return this.http.get<ApiResponse<Appointment[]>>(
 `${this.apiUrl}/appointments/range?start=${start}&end=${end}`
 );
 }

 updateAppointment(id: number, request: CreateAppointmentRequest): Observable<ApiResponse<Appointment>> {
 return this.http.put<ApiResponse<Appointment>>(`${this.apiUrl}/appointments/${id}`, request);
 }

 cancelAppointment(id: number): Observable<ApiResponse<void>> {
 return this.http.patch<ApiResponse<void>>(`${this.apiUrl}/appointments/${id}/cancel`, {});
 }

 confirmAppointment(id: number): Observable<ApiResponse<void>> {
 return this.http.patch<ApiResponse<void>>(`${this.apiUrl}/appointments/${id}/confirm`, {});
 }

 completeAppointment(id: number): Observable<ApiResponse<void>> {
 return this.http.patch<ApiResponse<void>>(`${this.apiUrl}/appointments/${id}/complete`, {});
 }

 deleteAppointment(id: number): Observable<ApiResponse<void>> {
 return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/appointments/${id}`);
 }
}
