import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// ── ApiResponse wrapper ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

// ── Dossier types ─────────────────────────────────────────────────────────────

export interface Dossier {
  id: number;
  patientId: number;
  patientFirstName: string;
  patientLastName: string;
  doctorId?: number;
  doctorFirstName?: string;
  doctorLastName?: string;
  doctorSpecialization?: string;
  diagnosis: string;
  treatment?: string;
  prescription?: string;
  recordDate: string;
  visitDate: string;
  glucose?: number;
  systolicBp?: number;
  diastolicBp?: number;
  bmi?: number;
  cholesterol?: number;
  creatinine?: number;
  medicationAdherence?: number;
  symptomSeverity?: number;
  doctorNotes?: string;
  progressionLabel?: 'improving' | 'stable' | 'worsening' | null;
  progressionConfidence?: string | null; // JSON: {"improving":40.2,"stable":35.1,"worsening":24.7}
  createdAt?: string;
  updatedAt?: string;
}

export interface DossierRequest {
  patientId: number;
  doctorId?: number;
  visitDate?: string;
  diagnosis: string;
  treatment?: string;
  prescription?: string;
  glucose?: number;
  systolicBp?: number;
  diastolicBp?: number;
  bmi?: number;
  cholesterol?: number;
  creatinine?: number;
  medicationAdherence?: number;
  symptomSeverity?: number;
  doctorNotes?: string;
}

/** @deprecated Use Dossier instead */
export type MedicalRecord = Dossier;

// ─────────────────────────────────────────────────────────────────────────────

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private dossierUrl = `${environment.apiUrl}/v1/doctor/medical-records`;

  constructor(private http: HttpClient) {}

  createDossier(request: DossierRequest): Observable<ApiResponse<Dossier>> {
    return this.http.post<ApiResponse<Dossier>>(this.dossierUrl, request);
  }

  getAllDossiers(): Observable<ApiResponse<Dossier[]>> {
    return this.http.get<ApiResponse<Dossier[]>>(this.dossierUrl);
  }

  getDossierById(id: number): Observable<ApiResponse<Dossier>> {
    return this.http.get<ApiResponse<Dossier>>(`${this.dossierUrl}/${id}`);
  }

  getDossiersByPatient(patientId: number): Observable<ApiResponse<Dossier[]>> {
    return this.http.get<ApiResponse<Dossier[]>>(`${this.dossierUrl}/patient/${patientId}`);
  }

  updateDossier(id: number, request: DossierRequest): Observable<ApiResponse<Dossier>> {
    return this.http.put<ApiResponse<Dossier>>(`${this.dossierUrl}/${id}`, request);
  }

  deleteDossier(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.dossierUrl}/${id}`);
  }

  predict(id: number): Observable<ApiResponse<Dossier>> {
    return this.http.post<ApiResponse<Dossier>>(`${this.dossierUrl}/${id}/predict`, {});
  }
}
