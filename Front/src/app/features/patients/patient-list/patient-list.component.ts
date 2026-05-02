import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PatientService, Patient } from '../../../core/services/patient.service';
import { PatientFormComponent } from './patient-form.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Patients</h1>
        <p>Manage your patient directory and medical records</p>
      </div>
      <button class="primary-btn" (click)="openAddDialog()">
        <mat-icon>add</mat-icon>
        New Patient
      </button>
    </div>

    <div class="content-card">
      <div class="card-header">
        <div class="search-container">
          <mat-icon>search</mat-icon>
          <input type="text" placeholder="Search patients by name, ID, or email...">
        </div>
        <button class="filter-btn">
          <mat-icon>filter_list</mat-icon>
          Filters
        </button>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Email</th>
              <th>Date of Birth</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let patient of patients">
              <td>
                <div class="patient-info">
                  <div class="avatar">{{ patient.firstName.charAt(0) }}{{ patient.lastName.charAt(0) }}</div>
                  <div>
                    <div class="name">{{ patient.firstName }} {{ patient.lastName }}</div>
                  </div>
                </div>
              </td>
              <td>{{ patient.email }}</td>
              <td>{{ patient.dateOfBirth || 'N/A' }}</td>
              <td>{{ patient.gender || 'Unknown' }}</td>
              <td>{{ patient.phoneNumber }}</td>
              <td><span class="status active">Active</span></td>
              <td>
                <div class="actions">
                  <button class="icon-btn" title="View"><mat-icon>visibility</mat-icon></button>
                  <button class="icon-btn" title="Edit" (click)="openEditDialog(patient)"><mat-icon>edit</mat-icon></button>
                  <button class="icon-btn" title="Delete" (click)="deletePatient(patient.id!)"><mat-icon>delete</mat-icon></button>
                </div>
              </td>
            </tr>

            <!-- Empty State -->
            <tr *ngIf="patients.length === 0 && !loading">
              <td colspan="7" class="empty-state">
                <mat-icon>people_outline</mat-icon>
                <p>No patients found. Click 'New Patient' to add one.</p>
              </td>
            </tr>
            <tr *ngIf="loading">
              <td colspan="7" class="loading-state">
                <p>Loading patients...</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="pagination" *ngIf="patients.length > 0">
        <span>Showing {{ patients.length }} entries</span>
        <div class="page-controls">
          <button class="page-btn disabled"><mat-icon>chevron_left</mat-icon></button>
          <button class="page-btn active">1</button>
          <button class="page-btn disabled"><mat-icon>chevron_right</mat-icon></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      animation: fadeIn 0.4s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
    h1 { font-size: 1.75rem; font-weight: 700; color: #0f172a; margin: 0 0 0.25rem 0; }
    .page-header p { color: #64748b; margin: 0; }
    
    .primary-btn { display: flex; align-items: center; gap: 0.5rem; background: #3b82f6; color: white; border: none; padding: 0.75rem 1.25rem; border-radius: 8px; font-weight: 500; font-family: inherit; cursor: pointer; transition: background 0.2s; }
    .primary-btn:hover { background: #2563eb; }
    .primary-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .content-card { background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); overflow: hidden; }
    .card-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e2e8f0; }

    .search-container { display: flex; align-items: center; gap: 0.5rem; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.5rem 1rem; border-radius: 8px; width: 350px; }
    .search-container mat-icon { color: #94a3b8; font-size: 1.25rem; }
    .search-container input { border: none; background: none; outline: none; width: 100%; font-family: inherit; color: #0f172a; }

    .filter-btn { display: flex; align-items: center; gap: 0.5rem; background: white; border: 1px solid #e2e8f0; color: #475569; padding: 0.5rem 1rem; border-radius: 8px; font-weight: 500; cursor: pointer; font-family: inherit; }
    .filter-btn:hover { background: #f8fafc; }

    .table-container { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th { background: #f8fafc; padding: 1rem 1.5rem; font-size: 0.75rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
    td { padding: 1rem 1.5rem; border-bottom: 1px solid #e2e8f0; color: #334155; font-size: 0.875rem; vertical-align: middle; }
    tbody tr:hover { background: #f8fafc; }

    .patient-info { display: flex; align-items: center; gap: 1rem; }
    .avatar { width: 40px; height: 40px; background: #3b82f6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.875rem; }
    .name { font-weight: 600; color: #0f172a; }

    .status { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; }
    .status.active { background: #d1fae5; color: #059669; }

    .actions { display: flex; gap: 0.5rem; }
    .icon-btn { background: none; border: none; color: #94a3b8; cursor: pointer; padding: 0.25rem; border-radius: 4px; display: flex; align-items: center; justify-content: center; }
    .icon-btn:hover { background: #f1f5f9; color: #3b82f6; }
    .icon-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .empty-state, .loading-state { text-align: center; padding: 3rem; color: #64748b; }
    .empty-state mat-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #cbd5e1; margin-bottom: 1rem; }

    .pagination { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; color: #64748b; font-size: 0.875rem; }
    .page-controls { display: flex; align-items: center; gap: 0.25rem; }
    .page-btn { background: white; border: 1px solid #e2e8f0; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 6px; color: #475569; cursor: pointer; font-family: inherit; font-size: 0.875rem; }
    .page-btn:hover:not(.disabled):not(.active) { background: #f8fafc; }
    .page-btn.active { background: #3b82f6; color: white; border-color: #3b82f6; }
    .page-btn.disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class PatientListComponent implements OnInit {
  patients: Patient[] = [];
  loading = true;

  constructor(
    private patientService: PatientService,
    private dialog: MatDialog,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.patientService.getAllPatients().subscribe({
      next: (response) => {
        // Backend ApiResponse uses status (int 200), not success (boolean)
        this.patients = response.data || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load patients', err);
        this.loading = false;
      }
    });
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(PatientFormComponent, {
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
        this.http.post<any>(`${environment.apiUrl}/auth/register/patient`, registerPayload).subscribe({
          next: () => {
            this.loadPatients();
          },
          error: (err: any) => {
            console.error('Registration failed', err);
            alert('Error: ' + (err?.error?.message || 'Could not create patient. Check all required fields.'));
          }
        });
      } else if (result) {
        // Edit was saved successfully, reload
        this.loadPatients();
      }
    });
  }

  openEditDialog(patient: Patient) {
    const dialogRef = this.dialog.open(PatientFormComponent, {
      width: '600px',
      data: { patient },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(updatedPatient => {
      if (updatedPatient && !updatedPatient.isNew) {
        this.loadPatients(); // refresh data
      }
    });
  }

  deletePatient(id: number): void {
    if (confirm('Are you sure you want to delete this patient?')) {
      this.patientService.deletePatient(id).subscribe({
        next: () => {
          this.patients = this.patients.filter(p => p.id !== id);
        },
        error: (err) => {
          console.error('Failed to delete patient', err);
        }
      });
    }
  }
}