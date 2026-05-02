import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';
import { MedicalRecordService, Dossier } from '../../../core/services/medical-record.service';
import { PatientService, Patient } from '../../../core/services/patient.service';
import { DossierFormComponent } from '../dossier-form/dossier-form.component';
import { DossierRequest } from '../../../core/services/medical-record.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dossier-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, DossierFormComponent],
  template: `
    <div class="dossier-detail-page">

      <!-- Back Button + Header -->
      <div class="page-header">
        <a routerLink="/dossier" class="back-btn">
          <mat-icon>arrow_back</mat-icon>
          <span>Back to Dossiers</span>
        </a>
        <div class="patient-header" *ngIf="patient()">
          <div class="patient-avatar-lg">
            {{ patient()!.firstName.charAt(0) }}{{ patient()!.lastName.charAt(0) }}
          </div>
          <div>
            <h1 class="patient-name-lg">{{ patient()!.firstName }} {{ patient()!.lastName }}</h1>
            <p class="patient-meta">{{ patient()!.email }} · {{ visits().length }} visit(s) on record</p>
          </div>
          <button class="btn-add-visit" (click)="openForm()">
            <mat-icon>add</mat-icon>
            Add Visit
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-state" *ngIf="loading()">
        <div class="spinner"></div>
        <p>Loading patient dossier...</p>
      </div>

      <!-- Chart -->
      <div class="chart-card" *ngIf="!loading() && visits().length > 0">
        <div class="chart-header">
          <span class="chart-title">Clinical Trend</span>
          <span class="chart-subtitle">Glucose · Blood Pressure · BMI across visits</span>
        </div>
        <div class="chart-container">
          <canvas #trendChart></canvas>
        </div>
      </div>

      <!-- Timeline -->
      <div class="timeline-section" *ngIf="!loading()">
        <h2 class="section-title">Visit Timeline</h2>

        <div class="empty-timeline" *ngIf="visits().length === 0">
          <mat-icon>event_busy</mat-icon>
          <p>No visits recorded yet.</p>
          <button class="btn-add-visit" (click)="openForm()">
            <mat-icon>add</mat-icon> Add First Visit
          </button>
        </div>

        <div class="timeline" *ngIf="visits().length > 0">
          <div class="timeline-item" *ngFor="let visit of visits(); let i = index">
            <div class="timeline-dot" [class]="getDotClass(visit.progressionLabel)">
              <mat-icon>{{ getProgressionIcon(visit.progressionLabel) }}</mat-icon>
            </div>

            <div class="visit-card">
              <!-- Card Header -->
              <div class="card-header">
                <div class="card-date">
                  <mat-icon>calendar_today</mat-icon>
                  {{ visit.visitDate | date:'EEEE, d MMMM yyyy' }}
                </div>
                <div class="card-actions">
                  <span class="badge" [class]="getBadgeClass(visit.progressionLabel)" *ngIf="visit.progressionLabel">
                    <mat-icon>{{ getProgressionIcon(visit.progressionLabel) }}</mat-icon>
                    {{ visit.progressionLabel | titlecase }}
                  </span>
                  <button
                    class="btn-predict"
                    (click)="runPredict(visit)"
                    [disabled]="predictingId() === visit.id"
                    title="Run ML prediction"
                  >
                    <mat-icon>psychology</mat-icon>
                    {{ predictingId() === visit.id ? 'Predicting...' : 'Predict' }}
                  </button>
                  <button class="btn-icon btn-edit" (click)="openForm(visit)" title="Edit visit">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button class="btn-icon btn-delete" (click)="deleteVisit(visit.id)" title="Delete visit">
                    <mat-icon>delete</mat-icon>
                  </button>
                </div>
              </div>

              <!-- ML Confidence Panel -->
              <div class="confidence-panel" *ngIf="parseConfidence(visit.progressionConfidence) as conf">
                <span class="confidence-title">Prediction Confidence</span>
                <div class="conf-row">
                  <span class="conf-label"><span class="conf-dot dot-improving"></span>Improving</span>
                  <div class="conf-track">
                    <div class="conf-bar bar-improving" [style.width.%]="conf.improving"></div>
                  </div>
                  <span class="conf-pct">{{ conf.improving | number:'1.1-1' }}%</span>
                </div>
                <div class="conf-row">
                  <span class="conf-label"><span class="conf-dot dot-stable"></span>Stable</span>
                  <div class="conf-track">
                    <div class="conf-bar bar-stable" [style.width.%]="conf.stable"></div>
                  </div>
                  <span class="conf-pct">{{ conf.stable | number:'1.1-1' }}%</span>
                </div>
                <div class="conf-row">
                  <span class="conf-label"><span class="conf-dot dot-worsening"></span>Worsening</span>
                  <div class="conf-track">
                    <div class="conf-bar bar-worsening" [style.width.%]="conf.worsening"></div>
                  </div>
                  <span class="conf-pct">{{ conf.worsening | number:'1.1-1' }}%</span>
                </div>
              </div>

              <!-- Metrics Grid -->
              <div class="metrics-grid">
                <div class="metric-tile" *ngIf="visit.glucose != null">
                  <span class="metric-icon">🩸</span>
                  <span class="metric-val">{{ visit.glucose }}</span>
                  <span class="metric-unit">mg/dL</span>
                  <span class="metric-label">Glucose</span>
                </div>
                <div class="metric-tile" *ngIf="visit.systolicBp != null">
                  <span class="metric-icon">❤️</span>
                  <span class="metric-val">{{ visit.systolicBp }}/{{ visit.diastolicBp }}</span>
                  <span class="metric-unit">mmHg</span>
                  <span class="metric-label">Blood Pressure</span>
                </div>
                <div class="metric-tile" *ngIf="visit.bmi != null">
                  <span class="metric-icon">⚖️</span>
                  <span class="metric-val">{{ visit.bmi }}</span>
                  <span class="metric-unit">BMI</span>
                  <span class="metric-label">Body Mass Index</span>
                </div>
                <div class="metric-tile" *ngIf="visit.cholesterol != null">
                  <span class="metric-icon">💊</span>
                  <span class="metric-val">{{ visit.cholesterol }}</span>
                  <span class="metric-unit">mg/dL</span>
                  <span class="metric-label">Cholesterol</span>
                </div>
                <div class="metric-tile" *ngIf="visit.creatinine != null">
                  <span class="metric-icon">🧪</span>
                  <span class="metric-val">{{ visit.creatinine }}</span>
                  <span class="metric-unit">mg/dL</span>
                  <span class="metric-label">Creatinine</span>
                </div>
                <div class="metric-tile" *ngIf="visit.medicationAdherence != null">
                  <span class="metric-icon">📋</span>
                  <span class="metric-val">{{ visit.medicationAdherence }}%</span>
                  <span class="metric-unit"></span>
                  <span class="metric-label">Med. Adherence</span>
                </div>
                <div class="metric-tile" *ngIf="visit.symptomSeverity != null">
                  <span class="metric-icon">📊</span>
                  <span class="metric-val">{{ visit.symptomSeverity }}/10</span>
                  <span class="metric-unit"></span>
                  <span class="metric-label">Symptom Severity</span>
                </div>
              </div>

              <!-- Diagnosis -->
              <div class="card-section" *ngIf="visit.diagnosis">
                <span class="section-label">Diagnosis</span>
                <p class="section-text">{{ visit.diagnosis }}</p>
              </div>

              <!-- Doctor Notes -->
              <div class="card-section notes-section" *ngIf="visit.doctorNotes">
                <span class="section-label">Doctor Notes</span>
                <p class="section-text notes-text">{{ visit.doctorNotes }}</p>
              </div>

              <!-- Doctor -->
              <div class="card-footer" *ngIf="visit.doctorFirstName">
                <mat-icon>medical_services</mat-icon>
                Dr. {{ visit.doctorFirstName }} {{ visit.doctorLastName }}
                <span *ngIf="visit.doctorSpecialization"> · {{ visit.doctorSpecialization }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Form Overlay -->
      <div class="modal-overlay" *ngIf="showForm()" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <app-dossier-form
            [patientId]="patientId"
            [editVisit]="editingVisit()"
            (saved)="onSaved($event)"
            (cancelled)="closeForm()"
          ></app-dossier-form>
        </div>
      </div>

    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

    * { box-sizing: border-box; }

    .dossier-detail-page {
      font-family: 'Outfit', sans-serif;
      color: #0f172a;
    }

    /* Header */
    .page-header { margin-bottom: 2rem; }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      color: #64748b;
      text-decoration: none;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
      transition: color 0.2s;
    }

    .back-btn:hover { color: #3b82f6; }
    .back-btn mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    .patient-header {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .patient-avatar-lg {
      width: 60px; height: 60px;
      background: linear-gradient(135deg, #38bdf8, #3b82f6);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .patient-name-lg { font-size: 1.5rem; font-weight: 700; margin: 0 0 0.2rem; }
    .patient-meta { color: #64748b; font-size: 0.9rem; margin: 0; }

    .btn-add-visit {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.6rem 1.25rem;
      background: #3b82f6;
      color: #fff;
      border: none;
      border-radius: 10px;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-add-visit:hover { background: #2563eb; transform: translateY(-1px); }
    .btn-add-visit mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    /* Chart */
    .chart-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 1.5rem;
      margin-bottom: 2rem;
      box-shadow: 0 1px 6px rgba(0,0,0,0.06);
    }

    .chart-header { margin-bottom: 1rem; }
    .chart-title { font-size: 1rem; font-weight: 600; color: #0f172a; display: block; }
    .chart-subtitle { font-size: 0.8rem; color: #94a3b8; }

    .chart-container {
      height: 260px;
      position: relative;
    }

    /* Timeline */
    .section-title { font-size: 1.1rem; font-weight: 600; margin: 0 0 1.5rem; }

    .timeline { position: relative; padding-left: 2.5rem; }

    .timeline::before {
      content: '';
      position: absolute;
      left: 12px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: #e2e8f0;
    }

    .timeline-item {
      position: relative;
      margin-bottom: 1.5rem;
    }

    .timeline-dot {
      position: absolute;
      left: -2.5rem;
      top: 1rem;
      width: 28px; height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #e2e8f0;
      z-index: 1;
    }

    .timeline-dot mat-icon { font-size: 0.9rem; width: 0.9rem; height: 0.9rem; color: #fff; }
    .dot-improving { background: #10b981; }
    .dot-stable    { background: #f59e0b; }
    .dot-worsening { background: #ef4444; }
    .dot-none      { background: #94a3b8; }

    /* Visit Card */
    .visit-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,0.05);
      transition: box-shadow 0.2s;
    }

    .visit-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #f1f5f9;
      background: #f8fafc;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .card-date {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-weight: 600;
      color: #334155;
      font-size: 0.95rem;
    }

    .card-date mat-icon { font-size: 1rem; width: 1rem; height: 1rem; color: #3b82f6; }

    .card-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-predict {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.9rem;
      background: linear-gradient(135deg, #8b5cf6, #6366f1);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-predict:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
    .btn-predict:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-predict mat-icon { font-size: 0.9rem; width: 0.9rem; height: 0.9rem; }

    .btn-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px; height: 32px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-icon mat-icon { font-size: 1rem; width: 1rem; height: 1rem; }
    .btn-edit   { background: #eff6ff; color: #3b82f6; }
    .btn-delete { background: #fef2f2; color: #ef4444; }
    .btn-edit:hover   { background: #3b82f6; color: #fff; }
    .btn-delete:hover { background: #ef4444; color: #fff; }

    /* Metrics Grid */
    .metrics-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding: 1.25rem;
    }

    .metric-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 0.75rem 1rem;
      min-width: 100px;
      text-align: center;
    }

    .metric-icon { font-size: 1.25rem; margin-bottom: 0.25rem; }
    .metric-val  { font-size: 1.15rem; font-weight: 700; color: #0f172a; }
    .metric-unit { font-size: 0.7rem; color: #94a3b8; margin-top: -2px; }
    .metric-label{ font-size: 0.72rem; color: #64748b; margin-top: 0.2rem; }

    /* Card sections */
    .card-section { padding: 0 1.25rem 1rem; }
    .section-label { font-size: 0.75rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; display: block; margin-bottom: 0.25rem; }
    .section-text  { color: #334155; font-size: 0.9rem; margin: 0; line-height: 1.5; }
    .notes-section { background: #fffbeb; border-top: 1px dashed #fde68a; border-radius: 0 0 16px 16px; padding: 0.75rem 1.25rem; }
    .notes-text    { font-style: italic; color: #92400e; }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.75rem 1.25rem;
      border-top: 1px solid #f1f5f9;
      font-size: 0.82rem;
      color: #64748b;
      background: #f8fafc;
    }

    .card-footer mat-icon { font-size: 0.9rem; width: 0.9rem; height: 0.9rem; color: #3b82f6; }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.3rem 0.7rem;
      border-radius: 20px;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .badge mat-icon { font-size: 0.85rem; width: 0.85rem; height: 0.85rem; }
    .badge-improving { background: #d1fae5; color: #065f46; }
    .badge-stable    { background: #fef3c7; color: #92400e; }
    .badge-worsening { background: #fee2e2; color: #991b1b; }

    /* Confidence Panel */
    .confidence-panel {
      padding: 0.75rem 1.25rem 1rem;
      border-top: 1px solid #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .confidence-title {
      font-size: 0.72rem;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 0.2rem;
    }

    .conf-row {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }

    .conf-label {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.78rem;
      color: #475569;
      min-width: 80px;
    }

    .conf-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .conf-dot.dot-improving { background: #10b981; }
    .conf-dot.dot-stable    { background: #f59e0b; }
    .conf-dot.dot-worsening { background: #ef4444; }

    .conf-track {
      flex: 1;
      height: 6px;
      background: #e2e8f0;
      border-radius: 99px;
      overflow: hidden;
    }

    .conf-bar {
      height: 100%;
      border-radius: 99px;
      transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .bar-improving { background: linear-gradient(90deg, #34d399, #10b981); }
    .bar-stable    { background: linear-gradient(90deg, #fbbf24, #f59e0b); }
    .bar-worsening { background: linear-gradient(90deg, #f87171, #ef4444); }

    .conf-pct {
      font-size: 0.78rem;
      font-weight: 600;
      color: #334155;
      min-width: 42px;
      text-align: right;
    }

    /* Loading */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 4rem;
      color: #64748b;
      gap: 1rem;
    }

    .spinner {
      width: 40px; height: 40px;
      border: 3px solid #e2e8f0;
      border-top-color: #3b82f6;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* Empty */
    .empty-timeline {
      text-align: center;
      padding: 3rem;
      color: #94a3b8;
    }

    .empty-timeline mat-icon { font-size: 3rem; width: 3rem; height: 3rem; display: block; margin: 0 auto 0.75rem; }

    /* Modal */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(3px);
    }

    .modal-box {
      background: #fff;
      border-radius: 20px;
      width: 90%;
      max-width: 700px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
  `]
})
export class DossierDetailComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('trendChart') chartRef!: ElementRef<HTMLCanvasElement>;

  patientId = 0;
  patient   = signal<Patient | null>(null);
  visits    = signal<Dossier[]>([]);
  loading   = signal(false);

  showForm     = signal(false);
  editingVisit = signal<Dossier | null>(null);
  predictingId = signal<number | null>(null);

  private chart: Chart | null = null;

  constructor(
    private route: ActivatedRoute,
    private recordService: MedicalRecordService,
    private patientService: PatientService
  ) {}

  ngOnInit(): void {
    this.patientId = Number(this.route.snapshot.paramMap.get('patientId'));
    this.loadData();
  }

  ngAfterViewInit(): void {
    // Chart drawn after data loads
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  loadData(): void {
    this.loading.set(true);

    this.patientService.getPatientById(this.patientId).subscribe({
      next: (res) => this.patient.set(res.data)
    });

    this.recordService.getDossiersByPatient(this.patientId).subscribe({
      next: (res) => {
        const sorted = (res.data ?? []).sort(
          (a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()
        );
        this.visits.set(sorted);
        this.loading.set(false);
        setTimeout(() => this.buildChart(), 100);
      },
      error: () => this.loading.set(false)
    });
  }

  buildChart(): void {
    if (!this.chartRef || this.visits().length === 0) return;

    this.chart?.destroy();

    const labels  = this.visits().map(v => v.visitDate);
    const glucose = this.visits().map(v => v.glucose ?? null);
    const systolic= this.visits().map(v => v.systolicBp ?? null);
    const bmi     = this.visits().map(v => v.bmi ?? null);

    this.chart = new Chart(this.chartRef.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Glucose (mg/dL)',
            data: glucose,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239,68,68,0.08)',
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true
          },
          {
            label: 'Systolic BP (mmHg)',
            data: systolic,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.08)',
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true
          },
          {
            label: 'BMI',
            data: bmi,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,0.08)',
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { family: 'Outfit', size: 12 } }
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Outfit', size: 11 } }
          },
          y: {
            grid: { color: '#f1f5f9' },
            ticks: { font: { family: 'Outfit', size: 11 } }
          }
        },
        interaction: { mode: 'nearest', axis: 'x', intersect: false }
      }
    });
  }

  runPredict(visit: Dossier): void {
    this.predictingId.set(visit.id);
    this.recordService.predict(visit.id).subscribe({
      next: (res) => {
        const updated = this.visits().map(v => v.id === visit.id ? res.data : v);
        this.visits.set(updated);
        this.predictingId.set(null);
      },
      error: (err) => {
        alert(err.error?.message ?? 'Prediction service unavailable.');
        this.predictingId.set(null);
      }
    });
  }

  deleteVisit(id: number): void {
    if (!confirm('Delete this visit record?')) return;
    this.recordService.deleteDossier(id).subscribe({
      next: () => {
        this.visits.set(this.visits().filter(v => v.id !== id));
        this.buildChart();
      },
      error: (err) => alert(err.error?.message ?? 'Failed to delete visit.')
    });
  }

  openForm(visit?: Dossier): void {
    this.editingVisit.set(visit ?? null);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingVisit.set(null);
  }

  onSaved(dossier: Dossier): void {
    const exists = this.visits().find(v => v.id === dossier.id);
    if (exists) {
      this.visits.set(this.visits().map(v => v.id === dossier.id ? dossier : v));
    } else {
      this.visits.set(
        [...this.visits(), dossier].sort(
          (a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()
        )
      );
    }
    this.closeForm();
    setTimeout(() => this.buildChart(), 100);
  }

  parseConfidence(json?: string | null): { improving: number; stable: number; worsening: number } | null {
    if (!json) return null;
    try {
      const raw = JSON.parse(json);
      return {
        improving: raw['improving'] ?? 0,
        stable:    raw['stable']    ?? 0,
        worsening: raw['worsening'] ?? 0
      };
    } catch {
      return null;
    }
  }

  getBadgeClass(label?: string | null): string {
    switch (label) {
      case 'improving': return 'badge badge-improving';
      case 'stable':    return 'badge badge-stable';
      case 'worsening': return 'badge badge-worsening';
      default:          return 'badge';
    }
  }

  getDotClass(label?: string | null): string {
    switch (label) {
      case 'improving': return 'timeline-dot dot-improving';
      case 'stable':    return 'timeline-dot dot-stable';
      case 'worsening': return 'timeline-dot dot-worsening';
      default:          return 'timeline-dot dot-none';
    }
  }

  getProgressionIcon(label?: string | null): string {
    switch (label) {
      case 'improving': return 'trending_up';
      case 'stable':    return 'trending_flat';
      case 'worsening': return 'trending_down';
      default:          return 'radio_button_unchecked';
    }
  }
}
