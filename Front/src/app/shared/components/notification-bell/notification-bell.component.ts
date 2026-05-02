import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  signal,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { NotificationService, AppNotification } from '../../services/notification.service';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-bell.component.html',
  styleUrls: ['./notification-bell.component.scss']
})
export class NotificationBellComponent implements OnInit, OnDestroy {

  private notificationService = inject(NotificationService);
  private router = inject(Router);

  // ── Signals ────────────────────────────────────────────────────────────────
  notifications = signal<AppNotification[]>([]);
  unreadCount   = signal<number>(0);
  isOpen        = signal<boolean>(false);

  private pollSub?: Subscription;
  private readonly POLL_INTERVAL_MS = 30_000;

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit(): void {
    // Fetch count immediately, then every 30 seconds
    this.fetchCount();
    this.pollSub = interval(this.POLL_INTERVAL_MS)
      .pipe(switchMap(() => this.notificationService.getCount()))
      .subscribe({
        next: res => this.unreadCount.set(res.data ?? 0),
        error: () => { /* silently ignore polling errors */ }
      });
  }

  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  toggleDropdown(): void {
    const opening = !this.isOpen();
    this.isOpen.set(opening);
    if (opening) {
      this.fetchNotifications();
    }
  }

  markAsRead(event: MouseEvent, notification: AppNotification): void {
    event.stopPropagation(); // prevent row navigation
    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        this.notifications.update(list =>
          list.filter(n => n.id !== notification.id)
        );
        this.unreadCount.update(c => Math.max(0, c - 1));
      },
      error: err => console.error('Failed to mark notification as read', err)
    });
  }

  openDossier(notification: AppNotification): void {
    this.isOpen.set(false);
    this.router.navigate(['/dossier', notification.patientId]);
  }

  closeDropdown(): void {
    this.isOpen.set(false);
  }

  // ── Close on outside click ────────────────────────────────────────────────

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-bell-wrapper')) {
      this.isOpen.set(false);
    }
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  private fetchCount(): void {
    this.notificationService.getCount().subscribe({
      next: res => this.unreadCount.set(res.data ?? 0),
      error: () => {}
    });
  }

  private fetchNotifications(): void {
    this.notificationService.getUnread().subscribe({
      next: res => this.notifications.set(res.data ?? []),
      error: err => console.error('Failed to load notifications', err)
    });
  }

  /** Formats an ISO date string to a readable local date-time. */
  formatDate(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
}
