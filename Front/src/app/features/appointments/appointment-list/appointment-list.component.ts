import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AppointmentService, Appointment } from '../../../core/services/appointment.service';
import { AppointmentFormComponent } from './appointment-form.component';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatDialogModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Appointments</h1>
        <p>Schedule and manage patient appointments</p>
      </div>
      <div class="header-actions">
        <div class="view-toggle">
          <button class="active"><mat-icon>calendar_view_week</mat-icon> Week</button>
          <button><mat-icon>calendar_month</mat-icon> Month</button>
        </div>
        <button class="primary-btn" (click)="openAddDialog()">
          <mat-icon>add</mat-icon>
          New Appointment
        </button>
      </div>
    </div>

    <div class="calendar-layout">
      <!-- Sidebar / Calendar Picker -->
      <div class="calendar-sidebar">
        <div class="mini-calendar">
          <div class="month-header">
            <button class="icon-btn"><mat-icon>chevron_left</mat-icon></button>
            <span>October 2024</span>
            <button class="icon-btn"><mat-icon>chevron_right</mat-icon></button>
          </div>
          <div class="days-grid">
            <div class="day-name">Mo</div><div class="day-name">Tu</div><div class="day-name">We</div>
            <div class="day-name">Th</div><div class="day-name">Fr</div><div class="day-name">Sa</div><div class="day-name">Su</div>
            
            <div class="day disabled">28</div><div class="day disabled">29</div><div class="day disabled">30</div>
            <div class="day disabled">31</div><div class="day">1</div><div class="day">2</div><div class="day">3</div>
            <div class="day">4</div><div class="day">5</div><div class="day">6</div><div class="day">7</div>
            <div class="day">8</div><div class="day">9</div><div class="day">10</div><div class="day">11</div>
            <div class="day">12</div><div class="day">13</div><div class="day">14</div><div class="day">15</div>
            <div class="day">16</div><div class="day">17</div><div class="day">18</div><div class="day">19</div>
            <div class="day">20</div><div class="day">21</div><div class="day">22</div><div class="day">23</div>
            <div class="day active">24</div><div class="day">25</div><div class="day">26</div><div class="day">27</div>
            <div class="day">28</div><div class="day">29</div><div class="day">30</div><div class="day">31</div>
          </div>
        </div>

        <div class="filters-section">
          <h3>Quick Filters</h3>
          <label class="checkbox-label">
            <input type="checkbox" checked>
            <span class="checkmark"></span>
            All Doctors
          </label>
          <label class="checkbox-label">
            <input type="checkbox" checked>
            <span class="checkmark"></span>
            Pending
          </label>
          <label class="checkbox-label">
            <input type="checkbox" checked>
            <span class="checkmark"></span>
            Confirmed
          </label>
        </div>
      </div>

      <!-- Main Schedule View -->
      <div class="schedule-view">
        <div class="schedule-header">
          <h2>All Appointments Schedule</h2>
          <span class="badge">{{ appointments.length }} Appointments</span>
        </div>

        <div class="time-slots">
          
          <div class="time-row" *ngFor="let appt of appointments">
            <div class="time-label">{{ appt.appointmentDateTime | date:'shortTime' }}<br><small style="color: #94a3b8">{{ appt.appointmentDateTime | date:'MMM d' }}</small></div>
            <div class="slot-content">
              <div class="appointment-card" [ngClass]="getTypeClass(appt.reason)">
                <div class="card-left">
                  <div class="indicator"></div>
                  <div class="appt-details">
                    <h4>{{ appt.patient?.firstName }} {{ appt.patient?.lastName }}</h4>
                    <p>{{ appt.reason }} • Dr. {{ appt.doctor?.lastName }}</p>
                  </div>
                </div>
                <div class="card-right">
                  <div class="status-pill" [ngClass]="appt.status.toLowerCase()">{{ appt.status }}</div>
                  <div class="actions">
                    <button class="icon-btn" (click)="openEditDialog(appt)"><mat-icon>edit</mat-icon></button>
                    <button class="icon-btn" (click)="deleteAppointment(appt.id)" style="color: #ef4444;"><mat-icon>cancel</mat-icon></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="time-row" *ngIf="appointments.length === 0">
            <div class="time-label">-</div>
            <div class="slot-content empty">
              <span>{{ loading ? 'Loading appointments...' : 'No appointments scheduled.' }}</span>
            </div>
          </div>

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

    .header-actions { display: flex; gap: 1rem; }

    .view-toggle {
      display: flex; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;
    }
    .view-toggle button {
      background: none; border: none; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem; color: #64748b; font-weight: 500; cursor: pointer; font-family: inherit;
    }
    .view-toggle button.active { background: #f1f5f9; color: #0f172a; }
    .view-toggle mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .primary-btn { display: flex; align-items: center; gap: 0.5rem; background: #3b82f6; color: white; border: none; padding: 0.75rem 1.25rem; border-radius: 8px; font-weight: 500; font-family: inherit; cursor: pointer; transition: background 0.2s; }
    .primary-btn:hover { background: #2563eb; }
    .primary-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    .calendar-layout { display: grid; grid-template-columns: 320px 1fr; gap: 2rem; }
    .calendar-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }

    .mini-calendar { background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.5rem; box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1); }
    .month-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; font-weight: 600; color: #0f172a; }
    .icon-btn { background: none; border: none; color: #64748b; cursor: pointer; padding: 0.25rem; border-radius: 4px; }
    .icon-btn:hover { background: #f1f5f9; }

    .days-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.25rem; text-align: center; }
    .day-name { font-size: 0.75rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.5rem; }
    .day { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 0.875rem; color: #334155; cursor: pointer; margin: auto; }
    .day:hover:not(.disabled) { background: #f1f5f9; }
    .day.disabled { color: #cbd5e1; }
    .day.active { background: #3b82f6; color: white; font-weight: 600; }

    .filters-section { background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; padding: 1.5rem; box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1); }
    .filters-section h3 { margin: 0 0 1rem 0; font-size: 1rem; color: #0f172a; }
    .checkbox-label { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; color: #475569; font-size: 0.875rem; cursor: pointer; }

    .schedule-view { background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 3px 0 rgba(0,0,0,0.1); overflow: hidden; }
    .schedule-header { padding: 1.5rem; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 1rem; }
    .schedule-header h2 { margin: 0; font-size: 1.25rem; color: #0f172a; }
    .badge { background: #eff6ff; color: #3b82f6; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; }

    .time-slots { display: flex; flex-direction: column; }
    .time-row { display: flex; border-bottom: 1px solid #f1f5f9; min-height: 80px; }
    .time-label { width: 100px; padding: 1.5rem; color: #64748b; font-size: 0.875rem; font-weight: 500; border-right: 1px solid #f1f5f9; text-align: right; }
    .slot-content { flex: 1; padding: 1rem; display: flex; flex-direction: column; justify-content: center; }
    .slot-content.empty { color: #cbd5e1; font-size: 0.875rem; font-style: italic; }

    .appointment-card { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; border-radius: 8px; background: #f8fafc; border: 1px solid #e2e8f0; transition: transform 0.2s; }
    .appointment-card:hover { transform: translateX(4px); box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }

    .card-left { display: flex; align-items: center; gap: 1rem; }
    .card-right { display: flex; align-items: center; gap: 1rem; }
    .actions { display: flex; gap: 0.25rem; }

    .indicator { width: 4px; height: 32px; border-radius: 4px; }
    .type-checkup .indicator { background: #3b82f6; }
    .type-specialist .indicator { background: #8b5cf6; }
    .type-urgent .indicator { background: #ef4444; }
    .type-default .indicator { background: #10b981; }

    .appt-details h4 { margin: 0 0 0.25rem 0; color: #0f172a; font-size: 1rem; }
    .appt-details p { margin: 0; color: #64748b; font-size: 0.875rem; }

    .status-pill { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; text-transform: capitalize; }
    .status-pill.pending { background: #fef3c7; color: #d97706; }
    .status-pill.confirmed { background: #d1fae5; color: #059669; }
    .status-pill.completed { background: #dbeafe; color: #2563eb; }
    .status-pill.cancelled { background: #fee2e2; color: #ef4444; }
    .status-pill.no_show { background: #f3f4f6; color: #4b5563; }

    @media (max-width: 1024px) { .calendar-layout { grid-template-columns: 1fr; } }
  `]
})
export class AppointmentListComponent implements OnInit {
  appointments: Appointment[] = [];
  loading = true;

  constructor(
    private appointmentService: AppointmentService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    this.loading = true;
    this.appointmentService.getAllAppointments().subscribe({
      next: (res) => {
        if (res.status === 200 || res.data) {
          // Sometimes API wraps in 'data', sometimes direct depending on ApiResponse
          this.appointments = Array.isArray(res) ? res : (res.data || []);
          
          // Sort by date descending
          this.appointments.sort((a, b) => new Date(a.appointmentDateTime).getTime() - new Date(b.appointmentDateTime).getTime());
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load appointments', err);
        this.loading = false;
      }
    });
  }

  getTypeClass(reason: string): string {
    if (!reason) return 'type-default';
    const r = reason.toLowerCase();
    if (r.includes('check')) return 'type-checkup';
    if (r.includes('urgent') || r.includes('pain')) return 'type-urgent';
    if (r.includes('special')) return 'type-specialist';
    return 'type-default';
  }

  openAddDialog() {
    const dialogRef = this.dialog.open(AppointmentFormComponent, {
      width: '600px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAppointments();
      }
    });
  }

  openEditDialog(appointment: Appointment) {
    const dialogRef = this.dialog.open(AppointmentFormComponent, {
      width: '600px',
      data: { appointment },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAppointments();
      }
    });
  }

  deleteAppointment(id: number) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
      this.appointmentService.cancelAppointment(id).subscribe({
        next: () => {
          this.loadAppointments();
        },
        error: (err) => {
          console.error('Failed to cancel appointment', err);
        }
      });
    }
  }
}
