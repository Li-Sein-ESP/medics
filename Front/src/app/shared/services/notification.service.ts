import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../../core/services/auth.service';

// ── Notification model ────────────────────────────────────────────────────────

export interface AppNotification {
  id: number;
  message: string;
  patientName: string;
  patientId: number;
  type: string;
  isRead: boolean;
  createdAt: string;
  targetRole: string;
}

// ─────────────────────────────────────────────────────────────────────────────

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private readonly baseUrl = `${environment.apiUrl}/v1/notifications`;

  constructor(private http: HttpClient) {}

  /** Returns all unread notifications for the logged-in user's role. */
  getUnread(): Observable<ApiResponse<AppNotification[]>> {
    return this.http.get<ApiResponse<AppNotification[]>>(this.baseUrl);
  }

  /** Lightweight count used by the 30-second polling. */
  getCount(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.baseUrl}/count`);
  }

  /** Marks a single notification as read. */
  markAsRead(id: number): Observable<ApiResponse<AppNotification>> {
    return this.http.put<ApiResponse<AppNotification>>(`${this.baseUrl}/${id}/read`, {});
  }
}
