import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="page-header">
      <div>
        <h1>Medical Records</h1>
        <p>Access patient histories, lab results, and prescriptions</p>
      </div>
      <div class="header-actions">
        <div class="search-box">
          <mat-icon>search</mat-icon>
          <input type="text" placeholder="Search records...">
        </div>
        <button class="primary-btn">
          <mat-icon>upload_file</mat-icon>
          Upload Record
        </button>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="stats-row">
      <div class="stat-card">
        <mat-icon class="text-blue">description</mat-icon>
        <div class="stat-info">
          <span>Total Records</span>
          <h3>14,208</h3>
        </div>
      </div>
      <div class="stat-card">
        <mat-icon class="text-green">science</mat-icon>
        <div class="stat-info">
          <span>Lab Results</span>
          <h3>5,134</h3>
        </div>
      </div>
      <div class="stat-card">
        <mat-icon class="text-purple">medication</mat-icon>
        <div class="stat-info">
          <span>Prescriptions</span>
          <h3>8,902</h3>
        </div>
      </div>
    </div>

    <div class="content-card">
      <div class="card-header">
        <div class="tabs">
          <button class="tab active">All Records</button>
          <button class="tab">Recent</button>
          <button class="tab">Shared with me</button>
        </div>
        <button class="filter-btn">
          <mat-icon>filter_list</mat-icon>
          Filter
        </button>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Document Name</th>
              <th>Patient</th>
              <th>Type</th>
              <th>Date Added</th>
              <th>Size</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div class="doc-info">
                  <div class="doc-icon pdf"><mat-icon>picture_as_pdf</mat-icon></div>
                  <div class="doc-details">
                    <div class="name">Blood_Test_Results_Q3.pdf</div>
                    <div class="meta">Uploaded by Dr. Wilson</div>
                  </div>
                </div>
              </td>
              <td class="patient-name">Sarah Jenkins</td>
              <td><span class="tag tag-lab">Lab Result</span></td>
              <td>Oct 24, 2024</td>
              <td>2.4 MB</td>
              <td>
                <div class="actions">
                  <button class="icon-btn"><mat-icon>visibility</mat-icon></button>
                  <button class="icon-btn"><mat-icon>download</mat-icon></button>
                  <button class="icon-btn"><mat-icon>more_vert</mat-icon></button>
                </div>
              </td>
            </tr>

            <tr>
              <td>
                <div class="doc-info">
                  <div class="doc-icon img"><mat-icon>image</mat-icon></div>
                  <div class="doc-details">
                    <div class="name">Chest_XRay_Scan_01.jpg</div>
                    <div class="meta">Uploaded by Radiology Dept</div>
                  </div>
                </div>
              </td>
              <td class="patient-name">Michael Chang</td>
              <td><span class="tag tag-scan">Imaging</span></td>
              <td>Oct 22, 2024</td>
              <td>15.8 MB</td>
              <td>
                <div class="actions">
                  <button class="icon-btn"><mat-icon>visibility</mat-icon></button>
                  <button class="icon-btn"><mat-icon>download</mat-icon></button>
                  <button class="icon-btn"><mat-icon>more_vert</mat-icon></button>
                </div>
              </td>
            </tr>

            <tr>
              <td>
                <div class="doc-info">
                  <div class="doc-icon doc"><mat-icon>description</mat-icon></div>
                  <div class="doc-details">
                    <div class="name">Prescription_Lisinopril.docx</div>
                    <div class="meta">Uploaded by Dr. Larson</div>
                  </div>
                </div>
              </td>
              <td class="patient-name">Emily Davis</td>
              <td><span class="tag tag-rx">Prescription</span></td>
              <td>Oct 20, 2024</td>
              <td>124 KB</td>
              <td>
                <div class="actions">
                  <button class="icon-btn"><mat-icon>visibility</mat-icon></button>
                  <button class="icon-btn"><mat-icon>download</mat-icon></button>
                  <button class="icon-btn"><mat-icon>more_vert</mat-icon></button>
                </div>
              </td>
            </tr>
            
            <tr>
              <td>
                <div class="doc-info">
                  <div class="doc-icon pdf"><mat-icon>picture_as_pdf</mat-icon></div>
                  <div class="doc-details">
                    <div class="name">Annual_Physical_Notes.pdf</div>
                    <div class="meta">Uploaded by Dr. Khan</div>
                  </div>
                </div>
              </td>
              <td class="patient-name">Robert Wilson</td>
              <td><span class="tag tag-notes">Clinical Notes</span></td>
              <td>Oct 15, 2024</td>
              <td>1.1 MB</td>
              <td>
                <div class="actions">
                  <button class="icon-btn"><mat-icon>visibility</mat-icon></button>
                  <button class="icon-btn"><mat-icon>download</mat-icon></button>
                  <button class="icon-btn"><mat-icon>more_vert</mat-icon></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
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

    .page-header {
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

    .page-header p {
      color: #64748b;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      width: 280px;
    }

    .search-box mat-icon { color: #94a3b8; font-size: 1.25rem; }
    .search-box input {
      border: none;
      background: none;
      outline: none;
      width: 100%;
      font-family: inherit;
      color: #0f172a;
    }

    .primary-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #3b82f6;
      color: white;
      border: none;
      padding: 0.75rem 1.25rem;
      border-radius: 8px;
      font-weight: 500;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.2s;
    }
    .primary-btn:hover { background: #2563eb; }
    .primary-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }

    /* Stats */
    .stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .stat-card mat-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; }
    .text-blue { color: #3b82f6; }
    .text-green { color: #10b981; }
    .text-purple { color: #8b5cf6; }

    .stat-info span {
      color: #64748b;
      font-size: 0.875rem;
    }

    .stat-info h3 {
      margin: 0;
      color: #0f172a;
      font-size: 1.5rem;
      font-weight: 700;
    }

    /* Content Card */
    .content-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .tabs {
      display: flex;
    }

    .tab {
      background: none;
      border: none;
      padding: 1.25rem 1rem;
      color: #64748b;
      font-weight: 500;
      font-family: inherit;
      cursor: pointer;
      border-bottom: 2px solid transparent;
    }

    .tab.active {
      color: #3b82f6;
      border-bottom-color: #3b82f6;
    }

    .filter-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: white;
      border: 1px solid #e2e8f0;
      color: #475569;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
    }

    .table-container { width: 100%; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    
    th {
      background: #f8fafc;
      padding: 1rem 1.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #e2e8f0;
    }

    td {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e2e8f0;
      color: #334155;
      font-size: 0.875rem;
      vertical-align: middle;
    }

    tbody tr:hover { background: #f8fafc; }

    .doc-info { display: flex; align-items: center; gap: 1rem; }
    
    .doc-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .doc-icon.pdf { background: #fee2e2; color: #ef4444; }
    .doc-icon.img { background: #e0e7ff; color: #4f46e5; }
    .doc-icon.doc { background: #dbeafe; color: #2563eb; }

    .name { font-weight: 500; color: #0f172a; }
    .meta { font-size: 0.75rem; color: #64748b; margin-top: 0.25rem; }

    .patient-name { font-weight: 500; }

    .tag {
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .tag-lab { background: #d1fae5; color: #059669; }
    .tag-scan { background: #e0e7ff; color: #4f46e5; }
    .tag-rx { background: #f3e8ff; color: #9333ea; }
    .tag-notes { background: #f1f5f9; color: #475569; }

    .actions { display: flex; gap: 0.5rem; }
    
    .icon-btn {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 4px;
      display: flex;
    }
    
    .icon-btn:hover { background: #f1f5f9; color: #0f172a; }
    .icon-btn mat-icon { font-size: 1.25rem; width: 1.25rem; height: 1.25rem; }
  `]
})
export class RecordListComponent {}
