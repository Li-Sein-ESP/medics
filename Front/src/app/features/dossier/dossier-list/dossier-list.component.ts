import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MedicalRecordService, Dossier } from '../../../core/services/medical-record.service';
import { PatientService, Patient } from '../../../core/services/patient.service';

interface PatientDossierSummary {
  patient: Patient;
  latestVisit: Dossier | null;
  visitCount: number;
}

@Component({
  selector: 'app-dossier-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatIconModule],
  template: `
    <div class="dossier-list-page">

      <!-- Page Header -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <mat-icon>assignment</mat-icon>
            Gestion des Dossiers
          </h1>
          <p class="page-subtitle">Patient medical dossiers and visit history</p>
        </div>
        <div class="header-right">
          <div class="search-wrapper">
            <mat-icon class="search-icon">search</mat-icon>
            <input
              class="search-input"
              type="text"
              placeholder="Search patients..."
              [(ngModel)]="searchQuery"
              (input)="filterDossiers()"
            />
          </div>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-row">
        <div class="stat-card">
          <mat-icon>people</mat-icon>
          <div class="stat-info">
            <span class="stat-number">{{ totalPatients() }}</span>
            <span class="stat-label">Total Patients</span>
          </div>
        </div>
        <div class="stat-card">
          <mat-icon>event_note</mat-icon>
          <div class="stat-info">
            <span class="stat-number">{{ totalVisits() }}</span>
            <span class="stat-label">Total Visits</span>
          </div>
        </div>
        <div class="stat-card improving">
          <mat-icon>trending_up</mat-icon>
          <div class="stat-info">
            <span class="stat-number">{{ improvingCount() }}</span>
            <span class="stat-label">Improving</span>
          </div>
        </div>
        <div class="stat-card worsening">
          <mat-icon>trending_down</mat-icon>
          <div class="stat-info">
            <span class="stat-number">{{ worseningCount() }}</span>
            <span class="stat-label">Worsening</span>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div class="loading-state" *ngIf="loading()">
        <div class="spinner"></div>
        <p>Loading dossiers...</p>
      </div>

      <!-- Error -->
      <div class="error-state" *ngIf="error()">
        <mat-icon>error_outline</mat-icon>
        <p>{{ error() }}</p>
        <button class="btn-retry" (click)="loadData()">Retry</button>
      </div>

      <!-- Dossier Table -->
      <div class="dossier-table-wrapper" *ngIf="!loading() && !error()">
        <table class="dossier-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Last Visit</th>
              <th>Visits</th>
              <th>Glucose</th>
              <th>BP</th>
              <th>BMI</th>
              <th>Progression</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of filteredSummaries()" class="table-row">
              <td>
                <div class="patient-cell">
                  <div class="patient-avatar">
                    {{ item.patient.firstName.charAt(0) }}{{ item.patient.lastName.charAt(0) }}
                  </div>
                  <div class="patient-info">
                    <span class="patient-name">{{ item.patient.firstName }} {{ item.patient.lastName }}</span>
                    <span class="patient-email">{{ item.patient.email }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="date-text" *ngIf="item.latestVisit">
                  {{ item.latestVisit.visitDate | date:'dd MMM yyyy' }}
                </span>
                <span class="no-data" *ngIf="!item.latestVisit">—</span>
              </td>
              <td>
                <span class="visit-count">{{ item.visitCount }}</span>
              </td>
              <td>
                <span class="metric-value" *ngIf="item.latestVisit?.glucose != null">
                  {{ item.latestVisit?.glucose }} <small>mg/dL</small>
                </span>
                <span class="no-data" *ngIf="item.latestVisit?.glucose == null">—</span>
              </td>
              <td>
                <span class="metric-value" *ngIf="item.latestVisit?.systolicBp != null">
                  {{ item.latestVisit?.systolicBp }}/{{ item.latestVisit?.diastolicBp }} <small>mmHg</small>
                </span>
                <span class="no-data" *ngIf="item.latestVisit?.systolicBp == null">—</span>
              </td>
              <td>
                <span class="metric-value" *ngIf="item.latestVisit?.bmi != null">
                  {{ item.latestVisit?.bmi }}
                </span>
                <span class="no-data" *ngIf="item.latestVisit?.bmi == null">—</span>
              </td>
              <td>
                <span
                  class="badge"
                  [class]="getBadgeClass(item.latestVisit?.progressionLabel)"
                  *ngIf="item.latestVisit?.progressionLabel"
                >
                  <mat-icon>{{ getProgressionIcon(item.latestVisit?.progressionLabel) }}</mat-icon>
                  {{ item.latestVisit?.progressionLabel | titlecase }}
                </span>
                <span class="badge badge-none" *ngIf="!item.latestVisit?.progressionLabel">
                  No prediction
                </span>
              </td>
              <td>
                <div class="action-buttons">
                  <a
                    [routerLink]="['/dossier', item.patient.id]"
                    class="btn-view"
                    title="View dossier"
                  >
                    <mat-icon>visibility</mat-icon>
                  </a>
                </div>
              </td>
            </tr>
            <tr *ngIf="filteredSummaries().length === 0">
              <td colspan="8" class="empty-state">
                <mat-icon>folder_open</mat-icon>
                <p>No dossiers found</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

    .dossier-list-page {
      font-family: 'Outfit', sans-serif;
      color: #0f172a;
    }

    /* Header */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
    }

    .page-title {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.75rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 0.25rem;
    }

    .page-title mat-icon {
      font-size: 2rem;
      width: 2rem;
      height: 2rem;
      color: #3b82f6;
    }

    .page-subtitle {
      color: #64748b;
      margin: 0;
      font-size: 0.95rem;
    }

    /* Search */
    .search-wrapper {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 0.6rem 1rem;
      width: 280px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }

    .search-icon { color: #94a3b8; font-size: 1.1rem; }

    .search-input {
      border: none;
      outline: none;
      background: none;
      width: 100%;
      font-family: inherit;
      font-size: 0.9rem;
      color: #0f172a;
    }

    /* Stats */
    .stats-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 1.25rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      transition: transform 0.2s;
    }

    .stat-card:hover { transform: translateY(-2px); }

    .stat-card mat-icon {
      font-size: 1.75rem;
      width: 1.75rem;
      height: 1.75rem;
      color: #3b82f6;
      background: #eff6ff;
      padding: 0.5rem;
      border-radius: 10px;
    }

    .stat-card.improving mat-icon { color: #10b981; background: #d1fae5; }
    .stat-card.worsening mat-icon { color: #ef4444; background: #fee2e2; }

    .stat-info { display: flex; flex-direction: column; }
    .stat-number { font-size: 1.5rem; font-weight: 700; color: #0f172a; }
    .stat-label  { font-size: 0.8rem; color: #64748b; }

    /* Table */
    .dossier-table-wrapper {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 1px 6px rgba(0,0,0,0.06);
    }

    .dossier-table {
      width: 100%;
      border-collapse: collapse;
    }

    .dossier-table thead {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }

    .dossier-table th {
      padding: 1rem 1.25rem;
      text-align: left;
      font-size: 0.78rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .table-row {
      border-bottom: 1px solid #f1f5f9;
      transition: background 0.15s;
    }

    .table-row:hover { background: #f8fafc; }
    .table-row:last-child { border-bottom: none; }

    .dossier-table td {
      padding: 1rem 1.25rem;
      font-size: 0.9rem;
    }

    /* Patient cell */
    .patient-cell {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .patient-avatar {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #38bdf8, #3b82f6);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
      font-size: 0.85rem;
      flex-shrink: 0;
    }

    .patient-name { font-weight: 600; color: #0f172a; display: block; }
    .patient-email { font-size: 0.78rem; color: #94a3b8; display: block; }

    .date-text { color: #475569; }
    .visit-count { font-weight: 600; color: #3b82f6; }
    .metric-value { color: #334155; }
    .metric-value small { color: #94a3b8; font-size: 0.75em; }
    .no-data { color: #cbd5e1; }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.3rem 0.7rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .badge mat-icon { font-size: 0.9rem; width: 0.9rem; height: 0.9rem; }

    .badge-improving { background: #d1fae5; color: #065f46; }
    .badge-stable    { background: #fef3c7; color: #92400e; }
    .badge-worsening { background: #fee2e2; color: #991b1b; }
    .badge-none      { background: #f1f5f9; color: #94a3b8; }

    /* Actions */
    .action-buttons { display: flex; gap: 0.5rem; }

    .btn-view {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background: #eff6ff;
      color: #3b82f6;
      text-decoration: none;
      transition: all 0.2s;
    }

    .btn-view:hover { background: #3b82f6; color: #fff; }
    .btn-view mat-icon { font-size: 1.1rem; width: 1.1rem; height: 1.1rem; }

    /* Loading / Error */
    .loading-state, .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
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

    .error-state mat-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; color: #ef4444; }

    .btn-retry {
      padding: 0.5rem 1.5rem;
      background: #3b82f6;
      color: #fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-family: inherit;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #94a3b8;
    }

    .empty-state mat-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; display: block; margin: 0 auto 0.5rem; }
  `]
})
export class DossierListComponent implements OnInit {

  searchQuery = '';

  loading   = signal(false);
  error     = signal<string | null>(null);

  allSummaries      = signal<PatientDossierSummary[]>([]);
  filteredSummaries = signal<PatientDossierSummary[]>([]);

  totalPatients  = signal(0);
  totalVisits    = signal(0);
  improvingCount = signal(0);
  worseningCount = signal(0);

  constructor(
    private recordService: MedicalRecordService,
    private patientService: PatientService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set(null);

    this.patientService.getAllPatients().subscribe({
      next: (patRes) => {
        const patients = patRes.data ?? [];
        this.totalPatients.set(patients.length);

        this.recordService.getAllDossiers().subscribe({
          next: (dosRes) => {
            const dossiers = dosRes.data ?? [];
            this.totalVisits.set(dossiers.length);

            const summaries: PatientDossierSummary[] = patients.map(p => {
              const pVisits = dossiers
                .filter(d => d.patientId === p.id)
                .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

              return {
                patient: p,
                latestVisit: pVisits[0] ?? null,
                visitCount: pVisits.length
              };
            });

            this.improvingCount.set(
              summaries.filter(s => s.latestVisit?.progressionLabel === 'improving').length
            );
            this.worseningCount.set(
              summaries.filter(s => s.latestVisit?.progressionLabel === 'worsening').length
            );

            this.allSummaries.set(summaries);
            this.filteredSummaries.set(summaries);
            this.loading.set(false);
          },
          error: (err) => {
            this.error.set('Failed to load dossiers. ' + (err.error?.message ?? ''));
            this.loading.set(false);
          }
        });
      },
      error: (err) => {
        this.error.set('Failed to load patients. ' + (err.error?.message ?? ''));
        this.loading.set(false);
      }
    });
  }

  filterDossiers(): void {
    const q = this.searchQuery.toLowerCase();
    if (!q) {
      this.filteredSummaries.set(this.allSummaries());
      return;
    }
    this.filteredSummaries.set(
      this.allSummaries().filter(s =>
        `${s.patient.firstName} ${s.patient.lastName}`.toLowerCase().includes(q) ||
        s.patient.email?.toLowerCase().includes(q)
      )
    );
  }

  getBadgeClass(label?: string | null): string {
    switch (label) {
      case 'improving': return 'badge badge-improving';
      case 'stable':    return 'badge badge-stable';
      case 'worsening': return 'badge badge-worsening';
      default:          return 'badge badge-none';
    }
  }

  getProgressionIcon(label?: string | null): string {
    switch (label) {
      case 'improving': return 'trending_up';
      case 'stable':    return 'trending_flat';
      case 'worsening': return 'trending_down';
      default:          return 'help_outline';
    }
  }
}
