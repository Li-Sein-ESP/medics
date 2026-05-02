import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/services/auth.service';

// ── Patient map model ─────────────────────────────────────────────────────────

export interface PatientMapData {
  patientId: number;
  patientName: string;
  latitude: number;
  longitude: number;
  /** "improving" | "stable" | "worsening" | "unknown" */
  latestProgressionLabel: string;
  /** ISO date string — null if the patient has no records yet */
  lastVisitDate: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────

@Injectable({
  providedIn: 'root'
})
export class PatientMapService {

  private readonly mapDataUrl = `${environment.apiUrl}/v1/agent/patients/map-data`;

  constructor(private http: HttpClient) {}

  /** Fetches all patients with coordinates and their latest risk label. */
  getMapData(): Observable<ApiResponse<PatientMapData[]>> {
    return this.http.get<ApiResponse<PatientMapData[]>>(this.mapDataUrl);
  }
}
