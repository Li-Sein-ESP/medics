import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { DoctorService, Doctor } from '../../../core/services/doctor.service';
import { DoctorFormComponent } from './doctor-form.component';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Medical Staff</h1>
        <p>Manage doctors, specialists, and their availability schedules</p>
      </div>
      <div class="header-actions">
        <div class="search-box">
          <mat-icon>search</mat-icon>
          <input type="text" placeholder="Search by name or specialty...">
        </div>
        <button class="primary-btn" (click)="openAddDialog()">
          <mat-icon>person_add</mat-icon>
          Add Doctor
        </button>
      </div>
    </div>

    <!-- Specialty Filters -->
    <div class="filters">
      <button class="filter-pill active">All Specialists</button>
      <button class="filter-pill">Cardiology</button>
      <button class="filter-pill">Neurology</button>
      <button class="filter-pill">Pediatrics</button>
      <button class="filter-pill">Orthopedics</button>
      <button class="filter-pill">General Practice</button>
    </div>

    <!-- Doctors Grid -->
    <div class="doctors-grid" *ngIf="!loading && doctors.length > 0">
      
      <div class="doctor-card" *ngFor="let doctor of doctors; let i = index">
        <div class="card-top">
          <div class="status online"></div>
          <div>
            <button class="menu-btn" (click)="openEditDialog(doctor)"><mat-icon>edit</mat-icon></button>
            <button class="menu-btn" (click)="deleteDoctor(doctor.id!)" style="margin-left: 8px;"><mat-icon>delete</mat-icon></button>
          </div>
        </div>
        <div class="profile-info">
          <div class="avatar-large" [ngClass]="getAvatarColor(i)">
            <span>{{ doctor.firstName.charAt(0) }}{{ doctor.lastName.charAt(0) }}</span>
          </div>
          <h3>Dr. {{ doctor.firstName }} {{ doctor.lastName }}</h3>
          <p class="specialty">{{ doctor.specialization || 'General Practice' }}</p>
        </div>
        <div class="stats">
          <div class="stat">
            <span class="value">4.{{ i % 5 + 5 }}</span>
            <span class="label"><mat-icon class="star">star</mat-icon> Rating</span>
          </div>
          <div class="divider"></div>
          <div class="stat">
            <span class="value">{{ doctor.consultationFee || 100 | currency:'USD' }}</span>
            <span class="label">Consultation</span>
          </div>
        </div>
        <div class="card-actions">
          <button class="secondary-btn">View Profile</button>
          <button class="primary-btn-small">Schedule</button>
        </div>
      </div>

    </div>

    <div *ngIf="loading" class="empty-state">
      <p>Loading doctors...</p>
    </div>

    <div *ngIf="!loading && doctors.length === 0" class="empty-state">
      <mat-icon>medical_services</mat-icon>
      <p>No medical staff found.</p>
    </div>
  `,
  styles: [`
    :host { display: block; animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
    h1 { font-size: 1.75rem; font-weight: 700; color: #0f172a; margin: 0 0 0.25rem 0; }
    .page-header p { color: #64748b; margin: 0; }
    .header-actions { display: flex; gap: 1rem; }

    .search-box { display: flex; align-items: center; gap: 0.5rem; background: #ffffff; border: 1px solid #e2e8f0; padding: 0.5rem 1rem; border-radius: 8px; width: 280px; }
    .search-box mat-icon { color: #94a3b8; font-size: 1.25rem; }
    .search-box input { border: none; background: none; outline: none; width: 100%; font-family: inherit; color: #0f172a; }

    .primary-btn { display: flex; align-items: center; gap: 0.5rem; background: #3b82f6; color: white; border: none; padding: 0.75rem 1.25rem; border-radius: 8px; font-weight: 500; font-family: inherit; cursor: pointer; transition: background 0.2s; }
    .primary-btn:hover { background: #2563eb; }
    .primary-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .filters { display: flex; gap: 0.75rem; margin-bottom: 2rem; overflow-x: auto; padding-bottom: 0.5rem; }
    .filter-pill { background: #ffffff; border: 1px solid #e2e8f0; padding: 0.5rem 1.25rem; border-radius: 20px; color: #64748b; font-weight: 500; cursor: pointer; white-space: nowrap; transition: all 0.2s; font-family: inherit; }
    .filter-pill:hover { border-color: #cbd5e1; color: #0f172a; }
    .filter-pill.active { background: #eff6ff; color: #3b82f6; border-color: #bfdbfe; }

    .doctors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }

    .doctor-card { background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 1.5rem; display: flex; flex-direction: column; align-items: center; transition: all 0.2s; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06); }
    .doctor-card:hover { transform: translateY(-4px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-color: #cbd5e1; }

    .card-top { width: 100%; display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: -1rem; }
    .status { width: 12px; height: 12px; border-radius: 50%; border: 2px solid #ffffff; box-shadow: 0 0 0 1px #e2e8f0; }
    .status.online { background: #10b981; }
    .menu-btn { background: none; border: none; color: #94a3b8; cursor: pointer; padding: 0; }
    .menu-btn:hover { color: #ef4444; }

    .profile-info { display: flex; flex-direction: column; align-items: center; margin-bottom: 1.5rem; text-align: center; }
    .avatar-large { width: 80px; height: 80px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 600; margin-bottom: 1rem; }
    
    .bg-blue { background: #3b82f6; box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2); }
    .bg-purple { background: #8b5cf6; box-shadow: 0 4px 6px -1px rgba(139, 92, 246, 0.2); }
    .bg-orange { background: #f97316; box-shadow: 0 4px 6px -1px rgba(249, 115, 22, 0.2); }
    .bg-green { background: #10b981; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.2); }

    .profile-info h3 { margin: 0 0 0.25rem 0; color: #0f172a; font-size: 1.125rem; }
    .specialty { margin: 0; color: #64748b; font-size: 0.875rem; background: #f1f5f9; padding: 0.25rem 0.75rem; border-radius: 12px; }

    .stats { width: 100%; display: flex; justify-content: center; gap: 1.5rem; margin-bottom: 1.5rem; }
    .stat { display: flex; flex-direction: column; align-items: center; }
    .stat .value { font-weight: 700; color: #0f172a; font-size: 1.125rem; }
    .stat .label { font-size: 0.75rem; color: #64748b; display: flex; align-items: center; gap: 0.25rem; }
    .star { font-size: 0.875rem; width: 0.875rem; height: 0.875rem; color: #fbbf24; }
    .divider { width: 1px; background: #e2e8f0; }

    .card-actions { display: flex; width: 100%; gap: 0.75rem; }
    .secondary-btn, .primary-btn-small { flex: 1; padding: 0.5rem; border-radius: 8px; font-weight: 500; font-size: 0.875rem; cursor: pointer; font-family: inherit; transition: all 0.2s; }
    .secondary-btn { background: white; border: 1px solid #e2e8f0; color: #475569; }
    .secondary-btn:hover { background: #f8fafc; border-color: #cbd5e1; }
    .primary-btn-small { background: #eff6ff; border: 1px solid transparent; color: #3b82f6; }
    .primary-btn-small:hover { background: #3b82f6; color: white; }

    .empty-state { text-align: center; padding: 4rem; color: #64748b; }
    .empty-state mat-icon { font-size: 4rem; width: 4rem; height: 4rem; color: #cbd5e1; margin-bottom: 1rem; }
  `]
})
export class DoctorListComponent implements OnInit {
  doctors: Doctor[] = [];
  loading = true;

  constructor(
    private doctorService: DoctorService,
    private dialog: MatDialog,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadDoctors();
  }

  loadDoctors(): void {
    this.loading = true;
    this.doctorService.getAllDoctors().subscribe({
      next: (response) => {
        // Backend ApiResponse uses status (int 200), not success (boolean)
        this.doctors = response.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load doctors', err);
        this.loading = false;
      }
    });
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(DoctorFormComponent, {
      width: '600px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.isNew) {
        const formData = result.data;
        // Map form fields to the exact RegisterRequest DTO fields the backend expects
        const registerPayload = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          address: formData.address || ''
        };
        this.http.post<any>(`${environment.apiUrl}/auth/register/doctor`, registerPayload).subscribe({
          next: () => {
            this.loadDoctors();
          },
          error: (err: any) => {
            console.error('Registration failed', err);
            alert('Error: ' + (err?.error?.message || 'Could not create doctor. Check all required fields.'));
          }
        });
      } else if (result) {
        this.loadDoctors();
      }
    });
  }

  openEditDialog(doctor: Doctor) {
    const dialogRef = this.dialog.open(DoctorFormComponent, {
      width: '600px',
      data: { doctor },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(updatedDoctor => {
      if (updatedDoctor) {
        this.loadDoctors();
      }
    });
  }

  deleteDoctor(id: number): void {
    if (confirm('Are you sure you want to remove this doctor?')) {
      this.doctorService.deleteDoctor(id).subscribe({
        next: () => {
          this.doctors = this.doctors.filter(d => d.id !== id);
        },
        error: (err) => {
          console.error('Failed to delete doctor', err);
        }
      });
    }
  }

  getAvatarColor(index: number): string {
    const colors = ['bg-blue', 'bg-purple', 'bg-orange', 'bg-green'];
    return colors[index % colors.length];
  }
}