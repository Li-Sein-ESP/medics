import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="split-layout">
      
      <!-- Left side: Hero / Branding -->
      <div class="hero-section">
        <div class="hero-content">
          <div class="brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
            </svg>
          </div>
          <h1 class="hero-title">MediCare <span>Plus</span></h1>
          <p class="hero-subtitle">The next generation of healthcare management. Streamlined, secure, and smart.</p>
          
          <div class="glass-cards-container">
            <div class="glass-card float-1">
              <div class="card-icon"><span class="material-icons">security</span></div>
              <div>
                <h4>Enterprise Security</h4>
                <p>HIPAA compliant data protection</p>
              </div>
            </div>
            <div class="glass-card float-2">
              <div class="card-icon"><span class="material-icons">speed</span></div>
              <div>
                <h4>Lightning Fast</h4>
                <p>Optimized for rapid access</p>
              </div>
            </div>
          </div>
        </div>
        <!-- Decorative blobs -->
        <div class="blob blob-1"></div>
        <div class="blob blob-2"></div>
      </div>

      <!-- Right side: Login Form -->
      <div class="form-section">
        <div class="form-container">
          <div class="form-header">
            <h2>Welcome Back</h2>
            <p>Please enter your details to sign in.</p>
          </div>

          <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="auth-form">
            
            <div class="input-group">
              <label for="email">Email</label>
              <div class="input-wrapper">
                <span class="material-icons input-icon">mail_outline</span>
                <input 
                  type="email" 
                  id="email"
                  name="username"
                  [(ngModel)]="username" 
                  required
                  email
                  placeholder="Enter your email"
                  #emailInput="ngModel"
                  [class.error]="emailInput.invalid && emailInput.touched"
                >
              </div>
              <span class="error-text" *ngIf="emailInput.invalid && emailInput.touched">
                Please enter a valid email.
              </span>
            </div>

            <div class="input-group">
              <label for="password">Password</label>
              <div class="input-wrapper">
                <span class="material-icons input-icon">lock_outline</span>
                <input 
                  [type]="hidePassword ? 'password' : 'text'" 
                  id="password"
                  name="password"
                  [(ngModel)]="password" 
                  required
                  placeholder="••••••••"
                  #passwordInput="ngModel"
                  [class.error]="passwordInput.invalid && passwordInput.touched"
                >
                <button type="button" class="toggle-password" (click)="hidePassword = !hidePassword">
                  <span class="material-icons">{{hidePassword ? 'visibility_off' : 'visibility'}}</span>
                </button>
              </div>
            </div>

            <div class="form-actions">
              <label class="checkbox-container">
                <input type="checkbox" name="rememberMe" [(ngModel)]="rememberMe">
                <span class="checkmark"></span>
                Remember me
              </label>
              <a href="#" class="forgot-password">Forgot password?</a>
            </div>

            <button 
              type="submit" 
              class="btn-primary" 
              [disabled]="loading || loginForm.invalid"
              [class.loading]="loading">
              <span *ngIf="!loading">Sign In</span>
              <mat-spinner *ngIf="loading" diameter="24" color="accent"></mat-spinner>
            </button>
            
          </form>

          <p class="signup-prompt">
            Don't have an account? <a href="#" class="signup-link">Contact Admin</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      font-family: 'Outfit', sans-serif;
    }

    .split-layout {
      display: flex;
      min-height: 100vh;
      background: #ffffff;
    }

    /* --- Left Side: Hero --- */
    .hero-section {
      flex: 1.2;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4rem;
      color: #ffffff;
    }

    .hero-content {
      position: relative;
      z-index: 10;
      max-width: 600px;
    }

    .brand-logo {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #38bdf8 0%, #3b82f6 100%);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 2rem;
      box-shadow: 0 10px 25px rgba(59, 130, 246, 0.5);
    }

    .brand-logo svg {
      width: 32px;
      height: 32px;
      color: white;
    }

    .hero-title {
      font-size: 4rem;
      font-weight: 700;
      line-height: 1.1;
      margin-bottom: 1rem;
      letter-spacing: -1px;
    }

    .hero-title span {
      color: #38bdf8;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      color: #94a3b8;
      line-height: 1.6;
      margin-bottom: 4rem;
      font-weight: 300;
      max-width: 80%;
    }

    .glass-cards-container {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .glass-card {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      width: fit-content;
      animation: float 6s ease-in-out infinite;
    }

    .float-2 {
      animation-delay: 1.5s;
      margin-left: 3rem;
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .glass-card h4 {
      margin: 0 0 0.25rem 0;
      font-size: 1.1rem;
      font-weight: 500;
      color: #f8fafc;
    }

    .glass-card p {
      margin: 0;
      font-size: 0.9rem;
      color: #94a3b8;
    }

    @keyframes float {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
      100% { transform: translateY(0px); }
    }

    .blob {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      z-index: 1;
      opacity: 0.5;
    }

    .blob-1 {
      width: 400px;
      height: 400px;
      background: #3b82f6;
      top: -100px;
      right: -100px;
    }

    .blob-2 {
      width: 500px;
      height: 500px;
      background: #0ea5e9;
      bottom: -150px;
      left: -150px;
    }

    /* --- Right Side: Form --- */
    .form-section {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      background: #ffffff;
    }

    .form-container {
      width: 100%;
      max-width: 420px;
    }

    .form-header {
      margin-bottom: 2.5rem;
    }

    .form-header h2 {
      font-size: 2rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 0.5rem 0;
    }

    .form-header p {
      color: #64748b;
      margin: 0;
      font-size: 1rem;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .input-group label {
      font-size: 0.9rem;
      font-weight: 500;
      color: #334155;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 1rem;
      color: #94a3b8;
      font-size: 1.25rem;
    }

    .input-wrapper input {
      width: 100%;
      padding: 0.875rem 1rem 0.875rem 2.75rem;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      font-family: inherit;
      font-size: 1rem;
      color: #0f172a;
      background: #f8fafc;
      transition: all 0.2s ease;
    }

    .input-wrapper input:focus {
      outline: none;
      border-color: #3b82f6;
      background: #ffffff;
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
    }

    .input-wrapper input.error {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .toggle-password {
      position: absolute;
      right: 1rem;
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 0;
    }

    .toggle-password:hover {
      color: #64748b;
    }

    .error-text {
      color: #ef4444;
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }

    .checkbox-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #475569;
      cursor: pointer;
    }

    .forgot-password {
      font-size: 0.9rem;
      color: #3b82f6;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .forgot-password:hover {
      color: #2563eb;
    }

    .btn-primary {
      width: 100%;
      padding: 1rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
    }

    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(59, 130, 246, 0.35);
    }

    .btn-primary:disabled {
      background: #94a3b8;
      cursor: not-allowed;
      box-shadow: none;
    }

    .signup-prompt {
      margin-top: 2rem;
      text-align: center;
      color: #64748b;
      font-size: 0.95rem;
    }

    .signup-link {
      color: #3b82f6;
      text-decoration: none;
      font-weight: 600;
    }

    .signup-link:hover {
      text-decoration: underline;
    }

    /* Responsive */
    @media (max-width: 968px) {
      .split-layout {
        flex-direction: column;
      }
      .hero-section {
        flex: none;
        padding: 3rem 2rem;
      }
      .hero-title {
        font-size: 2.5rem;
      }
      .glass-cards-container {
        display: none;
      }
      .form-section {
        padding: 3rem 2rem;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  username = '';
  password = '';
  rememberMe = false;
  hidePassword = true;
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    const rememberedEmail = localStorage.getItem('rememberEmail');
    if (rememberedEmail) {
      this.username = rememberedEmail;
      this.rememberMe = true;
    }
  }

  onLogin() {
    if (!this.username || !this.password) return;

    this.loading = true;
    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.status === 200) {
          this.authService.saveToken(res.data.token);
          this.authService.saveUser(res.data);

          if (this.rememberMe) {
            localStorage.setItem('rememberEmail', this.username);
          } else {
            localStorage.removeItem('rememberEmail');
          }

          this.router.navigate(['/dashboard']);
          this.showMessage('Welcome back!');
        }
      },
      error: (err: any) => {
        this.loading = false;
        const errorMsg = err.error?.message || 'Invalid email or password';
        this.showMessage(errorMsg);
      }
    });
  }

  private showMessage(msg: string) {
    this.snackBar.open(msg, 'Close', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['custom-snackbar']
    });
  }
}
