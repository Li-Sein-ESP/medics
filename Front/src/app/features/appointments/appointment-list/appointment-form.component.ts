import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AppointmentService } from '../../../core/services/appointment.service';
import { PatientService, Patient } from '../../../core/services/patient.service';
import { DoctorService, Doctor } from '../../../core/services/doctor.service';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="premium-dialog">
      <div class="dialog-header">
        <div class="header-content">
          <h2>{{ isEdit ? 'Edit Appointment' : 'Schedule New Appointment' }}</h2>
          <p>{{ isEdit ? 'Update appointment time, doctor, or patient details' : 'Select a patient, a doctor, and schedule the time' }}</p>
        </div>
        <button class="close-btn" mat-dialog-close><mat-icon>close</mat-icon></button>
      </div>
      
      <div class="dialog-body">
        <form [formGroup]="appointmentForm" class="premium-form">
          
          <div class="form-section">
            <h3 class="section-title"><mat-icon>people_outline</mat-icon> Participants</h3>
            
            <div class="form-row">
              <div class="input-group">
                <label>Select Patient</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">person_outline</mat-icon>
                  <select formControlName="patientId" required>
                    <option value="" disabled selected>Choose a patient...</option>
                    <option *ngFor="let patient of patients" [value]="patient.id">
                      {{ patient.firstName }} {{ patient.lastName }} ({{ patient.email }})
                    </option>
                  </select>
                </div>
              </div>

              <div class="input-group">
                <label>Select Doctor</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">medical_services</mat-icon>
                  <select formControlName="doctorId" required>
                    <option value="" disabled selected>Choose a doctor...</option>
                    <option *ngFor="let doctor of doctors" [value]="doctor.id">
                      Dr. {{ doctor.firstName }} {{ doctor.lastName }} - {{ doctor.specialization }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h3 class="section-title"><mat-icon>event</mat-icon> Schedule & Details</h3>
            
            <div class="form-row">
              <div class="input-group">
                <label>Date & Time</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">calendar_today</mat-icon>
                  <input type="datetime-local" formControlName="appointmentDateTime" required>
                </div>
              </div>

              <div class="input-group">
                <label>Duration (Minutes)</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">timer</mat-icon>
                  <input type="number" formControlName="durationMinutes">
                </div>
              </div>
            </div>

            <div class="input-group">
              <label>Reason for Visit</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">info_outline</mat-icon>
                <input type="text" formControlName="reason" required placeholder="e.g. Annual Checkup, Consultation">
              </div>
            </div>

            <div class="input-group">
              <label>Additional Notes</label>
              <div class="input-wrapper textarea-wrapper">
                <mat-icon class="input-icon">notes</mat-icon>
                <textarea formControlName="notes" rows="3" placeholder="Any specific requirements or symptoms..."></textarea>
              </div>
            </div>
          </div>

        </form>
      </div>
      
      <div class="dialog-footer">
        <button class="btn-secondary" mat-dialog-close>Cancel</button>
        <button class="btn-primary" [disabled]="appointmentForm.invalid || loading" (click)="onSubmit()">
          <mat-icon *ngIf="!loading">save</mat-icon>
          <span *ngIf="loading" class="spinner"></span>
          {{ loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Schedule Appointment') }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* Completely override the default dialog padding */
    :host { display: block; }
    
    .premium-dialog {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      font-family: 'Inter', 'Segoe UI', sans-serif;
      overflow: hidden;
    }

    .dialog-header {
      background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
      padding: 2rem 2.5rem;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      position: relative;
    }
    
    .dialog-header::before {
      content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 4px;
      background: linear-gradient(90deg, #10b981, #34d399);
    }

    .header-content h2 { margin: 0; color: #0f172a; font-weight: 700; font-size: 1.5rem; letter-spacing: -0.025em; }
    .header-content p { margin: 0.5rem 0 0 0; color: #64748b; font-size: 0.95rem; }

    .close-btn {
      background: #f1f5f9; border: none; width: 36px; height: 36px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center; color: #64748b; cursor: pointer; transition: all 0.2s;
    }
    .close-btn:hover { background: #e2e8f0; color: #0f172a; transform: rotate(90deg); }

    .dialog-body { padding: 2rem 2.5rem; max-height: 65vh; overflow-y: auto; }
    
    .dialog-body::-webkit-scrollbar { width: 6px; }
    .dialog-body::-webkit-scrollbar-track { background: transparent; }
    .dialog-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

    .form-section { margin-bottom: 2.5rem; }
    .form-section:last-child { margin-bottom: 0; }

    .section-title {
      font-size: 0.875rem; font-weight: 700; color: #10b981; text-transform: uppercase; letter-spacing: 0.05em;
      margin: 0 0 1.5rem 0; display: flex; align-items: center; gap: 0.5rem; border-bottom: 2px solid #f1f5f9; padding-bottom: 0.75rem;
    }
    .section-title mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .form-row { display: flex; gap: 1.5rem; margin-bottom: 1.25rem; }
    
    .input-group { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; margin-bottom: 1.25rem; }
    .form-row .input-group { margin-bottom: 0; }
    
    .input-group label { font-size: 0.875rem; font-weight: 600; color: #334155; }

    .input-wrapper {
      position: relative; display: flex; align-items: center;
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px;
      transition: all 0.2s ease; overflow: hidden;
    }
    .input-wrapper:focus-within {
      background: #ffffff; border-color: #10b981; box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
    }
    
    .input-wrapper.textarea-wrapper { align-items: flex-start; padding-top: 0.75rem; }

    .input-icon {
      color: #94a3b8; padding-left: 1rem; font-size: 1.25rem; width: 1.25rem; height: 1.25rem; transition: color 0.2s;
    }
    .input-wrapper:focus-within .input-icon { color: #10b981; }

    .input-wrapper input, .input-wrapper select, .input-wrapper textarea {
      flex: 1; border: none; background: transparent; padding: 0.75rem 1rem 0.75rem 0.75rem;
      font-size: 0.95rem; color: #0f172a; font-family: inherit; outline: none; width: 100%;
    }
    
    .input-wrapper select { cursor: pointer; appearance: none; }
    .input-wrapper textarea { resize: vertical; min-height: 80px; }
    
    .input-wrapper input::placeholder, .input-wrapper textarea::placeholder { color: #94a3b8; }

    .dialog-footer {
      padding: 1.5rem 2.5rem; border-top: 1px solid #e2e8f0; background: #f8fafc;
      display: flex; justify-content: flex-end; gap: 1rem; border-radius: 0 0 16px 16px;
    }

    .btn-secondary {
      background: white; border: 1px solid #e2e8f0; color: #475569; padding: 0.75rem 1.5rem;
      border-radius: 8px; font-weight: 600; font-size: 0.95rem; cursor: pointer; transition: all 0.2s;
    }
    .btn-secondary:hover { background: #f1f5f9; color: #0f172a; }

    .btn-primary {
      display: flex; align-items: center; gap: 0.5rem; background: #10b981; border: none; color: white;
      padding: 0.75rem 2rem; border-radius: 8px; font-weight: 600; font-size: 0.95rem; cursor: pointer;
      transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.2);
    }
    .btn-primary:hover:not(:disabled) { background: #059669; transform: translateY(-1px); box-shadow: 0 6px 8px -1px rgba(16, 185, 129, 0.3); }
    .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; box-shadow: none; opacity: 0.7; }
    .btn-primary mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    .spinner {
      width: 1rem; height: 1rem; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
      border-top-color: white; animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AppointmentFormComponent implements OnInit {
  appointmentForm: FormGroup;
  isEdit: boolean;
  loading = false;
  
  patients: Patient[] = [];
  doctors: Doctor[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AppointmentFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private doctorService: DoctorService
  ) {
    this.isEdit = !!data?.appointment;
    
    // Format datetime-local requires YYYY-MM-DDTHH:mm string format
    let defaultDateTime = '';
    if (this.isEdit && data?.appointment?.appointmentDateTime) {
      defaultDateTime = data.appointment.appointmentDateTime.substring(0, 16);
    }
    
    this.appointmentForm = this.fb.group({
      patientId: [data?.appointment?.patient?.id || '', Validators.required],
      doctorId: [data?.appointment?.doctor?.id || '', Validators.required],
      appointmentDateTime: [defaultDateTime, Validators.required],
      reason: [data?.appointment?.reason || '', Validators.required],
      durationMinutes: [data?.appointment?.durationMinutes || 30],
      notes: [data?.appointment?.notes || '']
    });
  }

  ngOnInit() {
    this.loadDropdownData();
  }
  
  loadDropdownData() {
    this.patientService.getAllPatients().subscribe(res => {
      if (res.status === 200) this.patients = res.data;
    });
    this.doctorService.getAllDoctors().subscribe(res => {
      if (res.status === 200) this.doctors = res.data;
    });
  }

  onSubmit() {
    if (this.appointmentForm.invalid) return;
    
    this.loading = true;
    const formValue = this.appointmentForm.getRawValue();

    if (this.isEdit) {
      this.appointmentService.updateAppointment(this.data.appointment.id, formValue).subscribe({
        next: (res: any) => {
          this.dialogRef.close(res.data);
          this.loading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.loading = false;
        }
      });
    } else {
      this.appointmentService.createAppointment(formValue).subscribe({
        next: (res: any) => {
          this.dialogRef.close(res.data);
          this.loading = false;
        },
        error: (err: any) => {
          console.error(err);
          this.loading = false;
        }
      });
    }
  }
}
