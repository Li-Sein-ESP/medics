import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { PatientRiskMapComponent } from './patient-risk-map/patient-risk-map.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterModule, PatientRiskMapComponent],
  template: `
    <div class="dashboard-header">
      <div>
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening today.</p>
      </div>
      <div class="date-filter">
        <span>Today, Oct 24</span>
        <mat-icon>expand_more</mat-icon>
      </div>
    </div>

    <!-- Top Stats Row -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon bg-blue">
          <mat-icon>people</mat-icon>
        </div>
        <div class="stat-info">
          <h3>Total Patients</h3>
          <div class="stat-value">1,284</div>
          <div class="stat-trend positive">
            <mat-icon>trending_up</mat-icon>
            <span>+12% this month</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-purple">
          <mat-icon>medical_services</mat-icon>
        </div>
        <div class="stat-info">
          <h3>Active Doctors</h3>
          <div class="stat-value">48</div>
          <div class="stat-trend positive">
            <mat-icon>trending_up</mat-icon>
            <span>+2 new this week</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-orange">
          <mat-icon>calendar_month</mat-icon>
        </div>
        <div class="stat-info">
          <h3>Appointments Today</h3>
          <div class="stat-value">156</div>
          <div class="stat-trend negative">
            <mat-icon>trending_down</mat-icon>
            <span>-5% from yesterday</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-green">
          <mat-icon>check_circle</mat-icon>
        </div>
        <div class="stat-info">
          <h3>Completed Consultations</h3>
          <div class="stat-value">89</div>
          <div class="stat-trend positive">
            <mat-icon>trending_up</mat-icon>
            <span>+18% this week</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Section: Quick Links & Recent Activity -->
    <div class="bottom-grid">
      
      <!-- Quick Navigation Cards -->
      <div class="nav-cards">
        <h2>Quick Navigation</h2>
        <div class="nav-grid">
          <div class="nav-card" routerLink="/patients">
            <mat-icon class="text-blue">group_add</mat-icon>
            <h4>Manage Patients</h4>
            <p>View or register new patients</p>
          </div>
          
          <div class="nav-card" routerLink="/appointments">
            <mat-icon class="text-purple">edit_calendar</mat-icon>
            <h4>Schedule Appt</h4>
            <p>Book a new appointment</p>
          </div>
          
          <div class="nav-card" routerLink="/records">
            <mat-icon class="text-orange">description</mat-icon>
            <h4>Medical Records</h4>
            <p>Access patient history files</p>
          </div>
          
          <div class="nav-card" routerLink="/doctors">
            <mat-icon class="text-green">badge</mat-icon>
            <h4>Doctor Roster</h4>
            <p>Manage staff availability</p>
          </div>
        </div>
      </div>

      <!-- Recent Activity / Appointments -->
      <div class="recent-activity">
        <div class="section-header">
          <h2>Upcoming Appointments</h2>
          <a routerLink="/appointments" class="view-all">View All</a>
        </div>
        
        <div class="activity-list">
          <div class="activity-item">
            <div class="time">09:00 AM</div>
            <div class="details">
              <h4>Sarah Jenkins</h4>
              <p>General Checkup with Dr. Smith</p>
            </div>
            <div class="status pending">Pending</div>
          </div>
          
          <div class="activity-item">
            <div class="time">09:30 AM</div>
            <div class="details">
              <h4>Michael Chang</h4>
              <p>Cardiology Follow-up</p>
            </div>
            <div class="status confirmed">Confirmed</div>
          </div>
          
          <div class="activity-item">
            <div class="time">10:15 AM</div>
            <div class="details">
              <h4>Emily Davis</h4>
              <p>Dental Cleaning</p>
            </div>
            <div class="status confirmed">Confirmed</div>
          </div>
          
          <div class="activity-item">
            <div class="time">11:00 AM</div>
            <div class="details">
              <h4>Robert Wilson</h4>
              <p>MRI Scan Results</p>
            </div>
            <div class="status pending">Pending</div>
          </div>
        </div>
      </div>
      
    </div>

    <!-- Patient Risk Map Section -->
    <app-patient-risk-map></app-patient-risk-map>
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

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 2rem;
    }

    h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 0.25rem 0;
    }

    .dashboard-header p {
      color: #64748b;
      margin: 0;
    }

    .date-filter {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #ffffff;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      color: #0f172a;
      font-weight: 500;
      cursor: pointer;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      gap: 1rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
      border: 1px solid #f1f5f9;
      transition: transform 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-4px);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .stat-icon mat-icon {
      color: white;
    }

    .bg-blue { background: #3b82f6; }
    .bg-purple { background: #8b5cf6; }
    .bg-orange { background: #f97316; }
    .bg-green { background: #10b981; }

    .stat-info h3 {
      font-size: 0.875rem;
      color: #64748b;
      margin: 0 0 0.25rem 0;
      font-weight: 500;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 0.5rem;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .stat-trend mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }

    .positive { color: #10b981; }
    .negative { color: #ef4444; }

    /* Bottom Grid */
    .bottom-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #0f172a;
      margin: 0 0 1rem 0;
    }

    .nav-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .nav-card {
      background: #ffffff;
      border-radius: 12px;
      padding: 1.5rem;
      border: 1px solid #e2e8f0;
      cursor: pointer;
      transition: all 0.2s;
    }

    .nav-card:hover {
      border-color: #3b82f6;
      box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.1);
    }

    .nav-card mat-icon {
      font-size: 2rem;
      width: 2rem;
      height: 2rem;
      margin-bottom: 1rem;
    }

    .text-blue { color: #3b82f6; }
    .text-purple { color: #8b5cf6; }
    .text-orange { color: #f97316; }
    .text-green { color: #10b981; }

    .nav-card h4 {
      margin: 0 0 0.25rem 0;
      color: #0f172a;
      font-size: 1rem;
    }

    .nav-card p {
      margin: 0;
      font-size: 0.75rem;
      color: #64748b;
    }

    /* Recent Activity */
    .recent-activity {
      background: #ffffff;
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e2e8f0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .section-header h2 { margin: 0; }

    .view-all {
      color: #3b82f6;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 1rem;
      border-radius: 8px;
      background: #f8fafc;
    }

    .time {
      font-weight: 600;
      color: #0f172a;
      font-size: 0.875rem;
      min-width: 70px;
    }

    .details {
      flex: 1;
    }

    .details h4 {
      margin: 0 0 0.25rem 0;
      color: #0f172a;
      font-size: 0.875rem;
    }

    .details p {
      margin: 0;
      font-size: 0.75rem;
      color: #64748b;
    }

    .status {
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status.pending {
      background: #fef3c7;
      color: #d97706;
    }

    .status.confirmed {
      background: #d1fae5;
      color: #059669;
    }
    
    @media (max-width: 1024px) {
      .bottom-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent {}