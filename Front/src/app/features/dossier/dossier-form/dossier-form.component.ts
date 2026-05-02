import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MedicalRecordService, Dossier, DossierRequest } from '../../../core/services/medical-record.service';

@Component({
  selector: 'app-dossier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="form-container">

      <!-- Form Header -->
      <div class="form-header">
        <div class="form-title-group">
          <mat-icon>{{ editVisit ? 'edit_note' : 'add_circle' }}</mat-icon>
          <h2>{{ editVisit ? 'Edit Visit' : 'New Visit Record' }}</h2>
        </div>
        <button class="btn-close" (click)="cancelled.emit()" type="button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="dossier-form">

        <!-- Visit Date + Diagnosis -->
        <div class="form-section">
          <h3 class="section-heading">General Information</h3>
          <div class="form-row">
            <div class="form-group">
              <label for="visitDate">Visit Date *</label>
              <input id="visitDate" type="date" formControlName="visitDate" class="form-control" />
              <span class="field-error" *ngIf="f['visitDate'].invalid && f['visitDate'].touched">
                Visit date is required.
              </span>
            </div>
          </div>
          <div class="form-group full-width">
            <label for="diagnosis">Diagnosis *</label>
            <textarea id="diagnosis" formControlName="diagnosis" class="form-control" rows="2" placeholder="Clinical diagnosis..."></textarea>
            <span class="field-error" *ngIf="f['diagnosis'].invalid && f['diagnosis'].touched">
              Diagnosis is required.
            </span>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="treatment">Treatment</label>
              <textarea id="treatment" formControlName="treatment" class="form-control" rows="2" placeholder="Treatment plan..."></textarea>
            </div>
            <div class="form-group">
              <label for="prescription">Prescription</label>
              <textarea id="prescription" formControlName="prescription" class="form-control" rows="2" placeholder="Medications prescribed..."></textarea>
            </div>
          </div>
        </div>

        <!-- Vital Signs -->
        <div class="form-section">
          <h3 class="section-heading">
            <span class="section-icon">❤️</span> Vital Signs
          </h3>
          <div class="form-row three-col">
            <div class="form-group">
              <label for="systolicBp">Systolic BP <small>(mmHg)</small></label>
              <input id="systolicBp" type="number" formControlName="systolicBp" class="form-control" placeholder="120" min="40" max="300" />
              <span class="field-error" *ngIf="f['systolicBp'].errors?.['min'] || f['systolicBp'].errors?.['max']">Must be 40–300</span>
            </div>
            <div class="form-group">
              <label for="diastolicBp">Diastolic BP <small>(mmHg)</small></label>
              <input id="diastolicBp" type="number" formControlName="diastolicBp" class="form-control" placeholder="80" min="20" max="200" />
              <span class="field-error" *ngIf="f['diastolicBp'].errors?.['min'] || f['diastolicBp'].errors?.['max']">Must be 20–200</span>
            </div>
            <div class="form-group">
              <label for="bmi">BMI</label>
              <input id="bmi" type="number" step="0.1" formControlName="bmi" class="form-control" placeholder="22.5" min="5" max="100" />
              <span class="field-error" *ngIf="f['bmi'].errors?.['min'] || f['bmi'].errors?.['max']">Must be 5–100</span>
            </div>
          </div>
        </div>

        <!-- Lab Values -->
        <div class="form-section">
          <h3 class="section-heading">
            <span class="section-icon">🧪</span> Lab Values
          </h3>
          <div class="form-row three-col">
            <div class="form-group">
              <label for="glucose">Glucose <small>(mg/dL)</small></label>
              <input id="glucose" type="number" step="0.1" formControlName="glucose" class="form-control" placeholder="90" min="0" max="1000" />
              <span class="field-error" *ngIf="f['glucose'].errors?.['min'] || f['glucose'].errors?.['max']">Must be 0–1000</span>
            </div>
            <div class="form-group">
              <label for="cholesterol">Cholesterol <small>(mg/dL)</small></label>
              <input id="cholesterol" type="number" step="0.1" formControlName="cholesterol" class="form-control" placeholder="180" min="0" max="2000" />
            </div>
            <div class="form-group">
              <label for="creatinine">Creatinine <small>(mg/dL)</small></label>
              <input id="creatinine" type="number" step="0.01" formControlName="creatinine" class="form-control" placeholder="1.0" min="0" max="50" />
            </div>
          </div>
        </div>

        <!-- Patient-Reported Outcomes -->
        <div class="form-section">
          <h3 class="section-heading">
            <span class="section-icon">📊</span> Patient-Reported Outcomes
          </h3>
          <div class="form-row">
            <div class="form-group">
              <label for="medicationAdherence">
                Medication Adherence
                <strong class="range-val">{{ f['medicationAdherence'].value ?? 0 }}%</strong>
              </label>
              <input
                id="medicationAdherence"
                type="range"
                formControlName="medicationAdherence"
                class="form-range"
                min="0" max="100" step="5"
              />
              <div class="range-labels"><span>0%</span><span>50%</span><span>100%</span></div>
            </div>
            <div class="form-group">
              <label for="symptomSeverity">
                Symptom Severity
                <strong class="range-val">{{ f['symptomSeverity'].value ?? 1 }}/10</strong>
              </label>
              <input
                id="symptomSeverity"
                type="range"
                formControlName="symptomSeverity"
                class="form-range"
                min="1" max="10" step="1"
              />
              <div class="range-labels"><span>1 (Mild)</span><span>5</span><span>10 (Severe)</span></div>
            </div>
          </div>
        </div>

        <!-- Doctor Notes -->
        <div class="form-section">
          <h3 class="section-heading">
            <span class="section-icon">📝</span> Doctor Notes
          </h3>
          <div class="form-group full-width">
            <textarea
              id="doctorNotes"
              formControlName="doctorNotes"
              class="form-control notes-area"
              rows="3"
              placeholder="Free-text clinical observations, recommendations..."
            ></textarea>
          </div>
        </div>

        <!-- Error Message -->
        <div class="submit-error" *ngIf="submitError()">
          <mat-icon>error_outline</mat-icon>
          {{ submitError() }}
        </div>

        <!-- Form Footer -->
        <div class="form-footer">
          <button type="button" class="btn-cancel" (click)="cancelled.emit()">Cancel</button>
          <button type="submit" class="btn-submit" [disabled]="submitting()">
            <mat-icon>{{ submitting() ? 'hourglass_empty' : 'save' }}</mat-icon>
            {{ submitting() ? 'Saving...' : (editVisit ? 'Save Changes' : 'Create Visit') }}
          </button>
        </div>

      </form>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

    * { box-sizing: border-box; }

    .form-container {
      font-family: 'Outfit', sans-serif;
      color: #0f172a;
    }

    /* Header */
    .form-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.5rem 1.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
      background: linear-gradient(135deg, #f8faff, #eff6ff);
    }

    .form-title-group {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .form-title-group mat-icon {
      font-size: 1.5rem;
      width: 1.5rem;
      height: 1.5rem;
      color: #3b82f6;
    }

    .form-title-group h2 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
    }

    .btn-close {
      background: none;
      border: none;
      cursor: pointer;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px; height: 32px;
      border-radius: 50%;
      transition: all 0.2s;
    }

    .btn-close:hover { background: #f1f5f9; color: #0f172a; }

    /* Form */
    .dossier-form { padding: 1.5rem 1.75rem; }

    .form-section {
      margin-bottom: 1.75rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.25rem;
    }

    .section-heading {
      font-size: 0.9rem;
      font-weight: 600;
      color: #475569;
      margin: 0 0 1rem;
      display: flex;
      align-items: center;
      gap: 0.4rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .section-icon { font-size: 1rem; }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-row.three-col { grid-template-columns: 1fr 1fr 1fr; }

    .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
    .form-group.full-width { grid-column: 1 / -1; }

    label {
      font-size: 0.82rem;
      font-weight: 600;
      color: #475569;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    label small { font-weight: 400; color: #94a3b8; }

    .form-control {
      padding: 0.55rem 0.85rem;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      color: #0f172a;
      background: #fff;
      transition: border-color 0.2s, box-shadow 0.2s;
      width: 100%;
    }

    .form-control:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59,130,246,0.12);
    }

    textarea.form-control { resize: vertical; min-height: 70px; }
    .notes-area { background: #fffbeb; border-color: #fde68a; min-height: 90px; }

    /* Range */
    .form-range {
      width: 100%;
      accent-color: #3b82f6;
      height: 6px;
      border-radius: 3px;
    }

    .range-val {
      background: #eff6ff;
      color: #3b82f6;
      padding: 0.1rem 0.5rem;
      border-radius: 20px;
      font-size: 0.8rem;
    }

    .range-labels {
      display: flex;
      justify-content: space-between;
      font-size: 0.72rem;
      color: #94a3b8;
      margin-top: 2px;
    }

    /* Validation */
    .field-error { font-size: 0.75rem; color: #ef4444; }

    /* Submit error */
    .submit-error {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 10px;
      padding: 0.75rem 1rem;
      color: #dc2626;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }

    .submit-error mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    /* Footer */
    .form-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 0.5rem;
    }

    .btn-cancel {
      padding: 0.6rem 1.5rem;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      background: #fff;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      color: #64748b;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-cancel:hover { border-color: #94a3b8; color: #0f172a; }

    .btn-submit {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.6rem 1.75rem;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: #fff;
      border: none;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-submit:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-submit mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }
  `]
})
export class DossierFormComponent implements OnInit {

  @Input() patientId!: number;
  @Input() editVisit: Dossier | null = null;

  @Output() saved     = new EventEmitter<Dossier>();
  @Output() cancelled = new EventEmitter<void>();

  form!: FormGroup;
  submitting  = signal(false);
  submitError = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private recordService: MedicalRecordService
  ) {}

  ngOnInit(): void {
    const v = this.editVisit;
    const today = new Date().toISOString().split('T')[0];

    this.form = this.fb.group({
      visitDate:          [v?.visitDate ?? today, Validators.required],
      diagnosis:          [v?.diagnosis ?? '', Validators.required],
      treatment:          [v?.treatment ?? ''],
      prescription:       [v?.prescription ?? ''],
      glucose:            [v?.glucose ?? null, [Validators.min(0), Validators.max(1000)]],
      systolicBp:         [v?.systolicBp ?? null, [Validators.min(40), Validators.max(300)]],
      diastolicBp:        [v?.diastolicBp ?? null, [Validators.min(20), Validators.max(200)]],
      bmi:                [v?.bmi ?? null, [Validators.min(5), Validators.max(100)]],
      cholesterol:        [v?.cholesterol ?? null, [Validators.min(0), Validators.max(2000)]],
      creatinine:         [v?.creatinine ?? null, [Validators.min(0), Validators.max(50)]],
      medicationAdherence:[v?.medicationAdherence ?? 80, [Validators.min(0), Validators.max(100)]],
      symptomSeverity:    [v?.symptomSeverity ?? 3, [Validators.min(1), Validators.max(10)]],
      doctorNotes:        [v?.doctorNotes ?? '']
    });
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.submitError.set(null);

    const raw = this.form.value;

    const request: DossierRequest = {
      patientId:          this.editVisit?.patientId ?? this.patientId,
      visitDate:          raw.visitDate,
      diagnosis:          raw.diagnosis,
      treatment:          raw.treatment || undefined,
      prescription:       raw.prescription || undefined,
      glucose:            raw.glucose != null ? Number(raw.glucose) : undefined,
      systolicBp:         raw.systolicBp != null ? Number(raw.systolicBp) : undefined,
      diastolicBp:        raw.diastolicBp != null ? Number(raw.diastolicBp) : undefined,
      bmi:                raw.bmi != null ? Number(raw.bmi) : undefined,
      cholesterol:        raw.cholesterol != null ? Number(raw.cholesterol) : undefined,
      creatinine:         raw.creatinine != null ? Number(raw.creatinine) : undefined,
      medicationAdherence:raw.medicationAdherence != null ? Number(raw.medicationAdherence) : undefined,
      symptomSeverity:    raw.symptomSeverity != null ? Number(raw.symptomSeverity) : undefined,
      doctorNotes:        raw.doctorNotes || undefined
    };

    const obs = this.editVisit
      ? this.recordService.updateDossier(this.editVisit.id, request)
      : this.recordService.createDossier(request);

    obs.subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.saved.emit(res.data);
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err.error?.message ?? 'Failed to save visit. Please try again.');
      }
    });
  }
}
