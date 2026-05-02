import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/services/auth.service';
import { NotificationBellComponent } from './shared/components/notification-bell/notification-bell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, MatIconModule, NotificationBellComponent],
  template: `
    <div class="app-layout" *ngIf="authService.isAuthenticated()">
      
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="brand-logo">
            <mat-icon>health_and_safety</mat-icon>
          </div>
          <div class="brand-text">MediCare <span>Plus</span></div>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <mat-icon>dashboard</mat-icon>
            <span>Overview</span>
          </a>
          <a routerLink="/patients" routerLinkActive="active" class="nav-item">
            <mat-icon>people</mat-icon>
            <span>Patients</span>
          </a>
          <a routerLink="/doctors" routerLinkActive="active" class="nav-item">
            <mat-icon>medical_services</mat-icon>
            <span>Doctors</span>
          </a>
          <a routerLink="/appointments" routerLinkActive="active" class="nav-item">
            <mat-icon>calendar_month</mat-icon>
            <span>Appointments</span>
          </a>
          <a routerLink="/dossier" routerLinkActive="active" class="nav-item">
            <mat-icon>assignment</mat-icon>
            <span>Dossiers</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <button class="logout-btn" (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="main-content">
        <!-- Top Header -->
        <header class="top-header">
          <div class="search-bar">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Search patients, doctors, or records...">
          </div>
          
          <div class="header-actions">
            <app-notification-bell></app-notification-bell>
            <div class="user-profile">
              <div class="avatar">
                <span>A</span>
              </div>
              <div class="user-info">
                <span class="user-name">Admin User</span>
                <span class="user-role">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="page-container">
          <router-outlet></router-outlet>
        </main>
      </div>

    </div>

    <!-- Login Page Fallback -->
    <div *ngIf="!authService.isAuthenticated()">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      height: 100vh;
      background: #f8fafc;
      font-family: 'Outfit', sans-serif;
    }

    /* --- Sidebar --- */
    .sidebar {
      width: 260px;
      background: #ffffff;
      border-right: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      padding: 1.5rem 0;
      transition: all 0.3s ease;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0 1.5rem;
      margin-bottom: 2.5rem;
    }

    .brand-logo {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #38bdf8 0%, #3b82f6 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .brand-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: #0f172a;
    }

    .brand-text span {
      color: #38bdf8;
    }

    .sidebar-nav {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0 1rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1rem;
      border-radius: 12px;
      color: #64748b;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .nav-item mat-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
    }

    .nav-item:hover {
      background: #f1f5f9;
      color: #0f172a;
    }

    .nav-item.active {
      background: #eff6ff;
      color: #3b82f6;
    }

    .nav-item.active mat-icon {
      color: #3b82f6;
    }

    .sidebar-footer {
      padding: 0 1.5rem;
    }

    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      background: none;
      border: none;
      color: #ef4444;
      font-weight: 500;
      font-size: 1rem;
      cursor: pointer;
      border-radius: 12px;
      transition: all 0.2s ease;
      font-family: inherit;
    }

    .logout-btn:hover {
      background: #fef2f2;
    }

    /* --- Main Content --- */
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .top-header {
      height: 72px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
    }

    .search-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #f1f5f9;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      width: 300px;
    }

    .search-bar mat-icon {
      color: #94a3b8;
      font-size: 1.25rem;
    }

    .search-bar input {
      border: none;
      background: none;
      outline: none;
      width: 100%;
      font-family: inherit;
      color: #0f172a;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .icon-btn {
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      position: relative;
      padding: 0.5rem;
      border-radius: 50%;
      transition: background 0.2s;
    }

    .icon-btn:hover {
      background: #f1f5f9;
    }

    .badge {
      position: absolute;
      top: 2px;
      right: 2px;
      background: #ef4444;
      color: white;
      font-size: 0.65rem;
      font-weight: bold;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      border: 2px solid #ffffff;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
    }

    .avatar {
      width: 36px;
      height: 36px;
      background: #3b82f6;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 600;
      font-size: 0.9rem;
      color: #0f172a;
    }

    .user-role {
      font-size: 0.75rem;
      color: #64748b;
    }

    .page-container {
      flex: 1;
      padding: 2rem;
      overflow-y: auto;
    }
  `]
})
export class App {
  constructor(public authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}