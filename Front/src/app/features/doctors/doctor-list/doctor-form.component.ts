import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Doctor, DoctorService } from '../../../core/services/doctor.service';

@Component({
  selector: 'app-doctor-form',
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
          <h2>{{ isEdit ? 'Edit Doctor Profile' : 'Add New Medical Staff' }}</h2>
          <p>{{ isEdit ? 'Update doctor details, specialty, and rates' : 'Register a new doctor into the MediCare directory' }}</p>
        </div>
        <button class="close-btn" mat-dialog-close><mat-icon>close</mat-icon></button>
      </div>
      
      <div class="dialog-body">
        <form [formGroup]="doctorForm" class="premium-form">
          
          <div class="form-section">
            <h3 class="section-title"><mat-icon>person_outline</mat-icon> Professional Information</h3>
            
            <div class="form-row">
              <div class="input-group">
                <label>First Name</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">badge</mat-icon>
                  <input type="text" formControlName="firstName" placeholder="e.g. Karim" required>
                </div>
              </div>
              <div class="input-group">
                <label>Last Name</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">badge</mat-icon>
                  <input type="text" formControlName="lastName" placeholder="e.g. Mansouri" required>
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="input-group">
                <label>Email Address</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">mail_outline</mat-icon>
                  <input type="email" formControlName="email" placeholder="dr.mansouri@medicare.tn" required>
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
          </div>

          <div class="form-section">
            <h3 class="section-title"><mat-icon>medical_services</mat-icon> Medical Practice</h3>
            
            <div class="form-row">
              <div class="input-group">
                <label>Specialty</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">local_hospital</mat-icon>
                  <select formControlName="specialization">
                    <option value="" disabled selected>Select specialty</option>
                    <option value="General Practice">General Practice</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                  </select>
                </div>
              </div>

              <div class="input-group">
                <label>Consultation Fee</label>
                <div class="input-wrapper">
                  <mat-icon class="input-icon">payments</mat-icon>
                  <input type="number" formControlName="consultationFee" placeholder="e.g. 150">
                </div>
              </div>
            </div>

            <div class="input-group" *ngIf="!isEdit" style="margin-top: 1.25rem;">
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
        <button class="btn-primary" [disabled]="doctorForm.invalid || loading" (click)="onSubmit()">
          <mat-icon *ngIf="!loading">save</mat-icon>
          <span *ngIf="loading" class="spinner"></span>
          {{ loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Doctor Profile') }}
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
      background: linear-gradient(135deg, #f5f3ff 0%, #ffffff 100%);
      padding: 2rem 2.5rem;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      position: relative;
    }
    
    .dialog-header::before {
      content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 4px;
      background: linear-gradient(90deg, #8b5cf6, #a78bfa);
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
      font-size: 0.875rem; font-weight: 700; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.05em;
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
      background: #ffffff; border-color: #8b5cf6; box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1);
    }

    .input-icon {
      color: #94a3b8; padding-left: 1rem; font-size: 1.25rem; width: 1.25rem; height: 1.25rem; transition: color 0.2s;
    }
    .input-wrapper:focus-within .input-icon { color: #8b5cf6; }

    .input-wrapper input, .input-wrapper select {
      flex: 1; border: none; background: transparent; padding: 0.75rem 1rem 0.75rem 0.75rem;
      font-size: 0.95rem; color: #0f172a; font-family: inherit; outline: none; width: 100%;
    }
    
    .input-wrapper select { cursor: pointer; appearance: none; }
    .input-wrapper input::placeholder { color: #94a3b8; }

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
      display: flex; align-items: center; gap: 0.5rem; background: #8b5cf6; border: none; color: white;
      padding: 0.75rem 2rem; border-radius: 8px; font-weight: 600; font-size: 0.95rem; cursor: pointer;
      transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(139, 92, 246, 0.2);
    }
    .btn-primary:hover:not(:disabled) { background: #7c3aed; transform: translateY(-1px); box-shadow: 0 6px 8px -1px rgba(139, 92, 246, 0.3); }
    .btn-primary:disabled { background: #94a3b8; cursor: not-allowed; box-shadow: none; opacity: 0.7; }
    .btn-primary mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    .spinner {
      width: 1rem; height: 1rem; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%;
      border-top-color: white; animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class DoctorFormComponent {
  doctorForm: FormGroup;
  isEdit: boolean;
  loading = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<DoctorFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private doctorService: DoctorService
  ) {
    this.isEdit = !!data?.doctor;
    
    this.doctorForm = this.fb.group({
      firstName: [data?.doctor?.firstName || '', Validators.required],
      lastName: [data?.doctor?.lastName || '', Validators.required],
      email: [data?.doctor?.email || '', [Validators.required, Validators.email]],
      phoneNumber: [data?.doctor?.phoneNumber || '', Validators.required],
      specialization: [data?.doctor?.specialization || ''],
      consultationFee: [data?.doctor?.consultationFee || null],
      password: [data?.doctor?.password || '']
    });

    if (!this.isEdit) {
      this.doctorForm.get('password')?.setValidators(Validators.required);
    } else {
      this.doctorForm.get('email')?.disable();
    }
  }

  onSubmit() {
    if (this.doctorForm.invalid) return;
    
    this.loading = true;
    const formValue = this.doctorForm.getRawValue();

    if (this.isEdit) {
      this.doctorService.updateDoctor(this.data.doctor.id, formValue).subscribe({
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
      // Pass data back to parent to handle registration
      this.dialogRef.close({ isNew: true, data: formValue });
    }
  }
}
