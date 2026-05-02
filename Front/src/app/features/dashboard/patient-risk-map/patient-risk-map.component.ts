import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  signal,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PatientMapService, PatientMapData } from '../../../shared/services/patient-map.service';

declare const L: any;

/** Maps each progression label to its hex colour. */
const PROGRESSION_COLORS: Record<string, string> = {
  improving: '#28a745',
  stable:    '#fd7e14',
  worsening: '#dc3545',
  unknown:   '#6c757d'
};

/** Human-readable labels shown in the legend and popups. */
const PROGRESSION_LABELS: Record<string, string> = {
  improving: 'Improving',
  stable:    'Stable',
  worsening: 'Worsening',
  unknown:   'Unknown'
};

@Component({
  selector: 'app-patient-risk-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './patient-risk-map.component.html',
  styleUrls: ['./patient-risk-map.component.scss']
})
export class PatientRiskMapComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  private mapService = inject(PatientMapService);
  private router     = inject(Router);

  // ── Signals ────────────────────────────────────────────────────────────────
  patients  = signal<PatientMapData[]>([]);
  isLoading = signal<boolean>(true);
  error     = signal<string | null>(null);

  // Legend items exposed to the template
  readonly legend = Object.entries(PROGRESSION_COLORS).map(([label, color]) => ({
    label: PROGRESSION_LABELS[label],
    color
  }));

  private map: any = null;
  private markers: any[] = [];

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit(): void {
    // Register the global bridge for Leaflet popup button → Angular Router
    (window as any).__navigateToDossier = (patientId: number) => {
      this.router.navigate(['/dossier', patientId]);
    };

    this.loadMapData();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    // Clean up global bridge to prevent memory leaks
    delete (window as any).__navigateToDossier;

    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  // ── Map initialisation ─────────────────────────────────────────────────────

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center:  [36.8065, 10.1815], // Tunis, Tunisia
      zoom:    11,
      zoomControl: true,
      scrollWheelZoom: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18
    }).addTo(this.map);
  }

  // ── Data loading ───────────────────────────────────────────────────────────

  private loadMapData(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.mapService.getMapData().subscribe({
      next: res => {
        const data = res.data ?? [];
        this.patients.set(data);
        this.isLoading.set(false);
        this.renderMarkers(data);
      },
      error: err => {
        console.error('Failed to load patient map data:', err);
        this.error.set('Could not load patient data. Please try again.');
        this.isLoading.set(false);
      }
    });
  }

  // ── Marker rendering ───────────────────────────────────────────────────────

  private renderMarkers(patients: PatientMapData[]): void {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    patients.forEach(patient => {
      const color = PROGRESSION_COLORS[patient.latestProgressionLabel] ?? PROGRESSION_COLORS['unknown'];
      const label = PROGRESSION_LABELS[patient.latestProgressionLabel] ?? 'Unknown';

      const marker = L.circleMarker(
        [patient.latitude, patient.longitude],
        {
          radius:      14,
          fillColor:   color,
          fillOpacity: 0.80,
          color:       '#ffffff',
          weight:      2.5
        }
      );

      const lastVisit = patient.lastVisitDate
        ? new Date(patient.lastVisitDate).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric'
          })
        : 'No visits yet';

      const popupHtml = `
        <div class="risk-map-popup">
          <div class="popup-dot" style="background:${color}"></div>
          <div class="popup-content">
            <strong class="popup-name">${patient.patientName}</strong>
            <p class="popup-status">
              Status: <span style="color:${color}; font-weight:600">${label}</span>
            </p>
            <p class="popup-date">Last visit: ${lastVisit}</p>
            <button
              class="popup-dossier-btn"
              onclick="window.__navigateToDossier(${patient.patientId})"
            >
              View Dossier →
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 240, className: 'risk-popup-wrapper' });
      marker.addTo(this.map!);
      this.markers.push(marker);
    });

    // Fit map to marker bounds if there are markers
    if (this.markers.length > 0) {
      const group = L.featureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.15));
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  get worseningCount(): number {
    return this.patients().filter(p => p.latestProgressionLabel === 'worsening').length;
  }
}
