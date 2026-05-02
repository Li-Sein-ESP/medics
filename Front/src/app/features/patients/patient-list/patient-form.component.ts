import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Patient, PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-patient-form',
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
          <h2>{{ isEdit ? 'Edit Patient Profile' : 'Add New Patient' }}</h2>
          <p>{{ isEdit ? 'Update patient details and medical information' : 'Register a new patient into the MediCare system' }}</p>
        </div>
        <button class="close-btn" mat-dialog-close><mat-icon>close</mat-icon></button>
      </div>
      
      <div class="dialog-body">
        <form [formGroup]="patientForm" class="premium-form">
          
          <div class="form-section">
            <h3 class="section-title"><mat-icon>person_outline</mat-icon> Personal Information</h3>
            
            <div class="form-row">
              <div class="input-group">
                <label>First Name</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">badge</mat-icon>
                  <input type="text" formControlName="firstName" placeholder="e.g. Ahmed" required>
                </div>
              </div>
              <div class="input-group">
                <label>Last Name</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">badge</mat-icon>
                  <input type="text" formControlName="lastName" placeholder="e.g. Ben Ali" required>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="input-group">
                <label>Email Address</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">mail_outline</mat-icon>
                  <input type="email" formControlName="email" placeholder="ahmed.benali@email.com" required>
                </div>
              </div>
              <div class="input-group">
                <label>Phone Number</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">phone</mat-icon>
                  <input type="tel" formControlName="phoneNumber" placeholder="+216 XX XXX XXX" required>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="input-group">
                <label>Date of Birth</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">calendar_today</mat-icon>
                  <input type="date" formControlName="birthDate">
                </div>
              </div>
              <div class="input-group">
                <label>Gender</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">wc</mat-icon>
                  <select formControlName="gender">
                    <option value="" disabled selected>Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h3 class="section-title"><mat-icon>medical_information</mat-icon> Contact & Medical Details</h3>
            
            <div class="input-group">
              <label>Home Address</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">home</mat-icon>
                <input type="text" formControlName="address" placeholder="e.g. Rue de Tunis, Cité Jardins, Tunis">
              </div>
            </div>

            <div class="input-group">
              <label>Emergency Contact</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">emergency</mat-icon>
                <input type="text" formControlName="emergencyContact" placeholder="Name and Phone Number">
              </div>
            </div>

            <div class="input-group">
              <label>Medical History & Notes</label>
              <div class="input-wrapper textarea-wrapper">
                <mat-icon class="input-icon">assignment</mat-icon>
                <textarea formControlName="medicalHistory" rows="3" placeholder="List any known allergies, chronic conditions, or important medical history..."></textarea>
              </div>
            </div>

            <div class="input-group" *ngIf="!isEdit">
              <label>Account Password</label>
              <div class="input-wrapper">
                <mat-icon class="input-icon">lock_outline</mat-icon>
                <input type="password" formControlName="password" placeholder="Create a secure password" required>
              </div>
            </div>
          </div>

        </form>
      </div>
      
      <div class="dialog-footer">
        <button class="btn-secondary" mat-dialog-close>Cancel</button>
        <button class="btn-primary" [disabled]="patientForm.invalid || loading" (click)="onSubmit()">
          <mat-icon *ngIf="!loading">save</mat-icon>
          <span *ngIf="loading" class="spinner"></span>
          {{ loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Patient Profile') }}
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
      background: linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%);
      padding: 2rem 2.5rem;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      position: relative;
    }
    
    .dialog-header::before {
      content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 4px;
      background: linear-gradient(90deg, #3b82f6, #60a5fa);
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
      font-size: 0.875rem; font-weight: 700; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.05em;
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
      background: #ffffff; border-color: #3b82f6; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
    }
    
    .input-wrapper.textarea-wrapper { align-items: flex-start; padding-top: 0.75rem; }

    .input-icon {
      color: #94a3b8; padding-left: 1rem; font-size: 1.25rem; width: 1.25rem; height: 1.25rem; transition: color 0.2s;
    }
    .input-wrapper:focus-within .input-icon { color: #3b82f6; }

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
      display: flex; align-items: center; gap: 0.5rem; background: #3b82f6; border: none; color: white;
      padding: 0.75rem 2rem; border-radius: 8px; font-weight: 600; font-size: 0.95rem; cursor: pointer;
      transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2);
    }
    .btn-primary:hover:not(:disabled) { background: #2563eb; transform: translateY(-1px); box-shadow: 0 6px 8px -1px rgba(59, 130, 246, 0.3); }
    .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; box-shadow: none; opacity: 0.7; }
    .btn-primary mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    .spinner {
      width: 1rem; height: 1rem; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
      border-top-color: white; animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class PatientFormComponent {
  patientForm: FormGroup;
  isEdit: boolean;
  loading = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<PatientFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private patientService: PatientService
  ) {
    this.isEdit = !!data?.patient;
    
    this.patientForm = this.fb.group({
      firstName: [data?.patient?.firstName || '', Validators.required],
      lastName: [data?.patient?.lastName || '', Validators.required],
      email: [data?.patient?.email || '', [Validators.required, Validators.email]],
      phoneNumber: [data?.patient?.phoneNumber || '', Validators.required],
      birthDate: [data?.patient?.birthDate || ''],
      gender: [data?.patient?.gender || ''],
      address: [data?.patient?.address || ''],
      emergencyContact: [data?.patient?.emergencyContact || ''],
      medicalHistory: [data?.patient?.medicalHistory || ''],
      password: [data?.patient?.password || '']
    });

    if (!this.isEdit) {
      this.patientForm.get('password')?.setValidators(Validators.required);
    } else {
      this.patientForm.get('email')?.disable(); // typically don't change email
    }
  }

  onSubmit() {
    if (this.patientForm.invalid) return;
    
    this.loading = true;
    const formValue = this.patientForm.getRawValue();

    if (this.isEdit) {
      this.patientService.updatePatient(this.data.patient.id, formValue).subscribe({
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
      // NOTE: Creating a patient is usually handled by AuthController (register)
      // Since we just need CRUD, we'll try to hit a POST endpoint if it exists
      // Wait, PatientController doesn't have a POST endpoint, the user uses /api/auth/register/patient
      
      // Let's just return the form value so the parent can handle it
      this.dialogRef.close({ isNew: true, data: formValue });
    }
  }
}
