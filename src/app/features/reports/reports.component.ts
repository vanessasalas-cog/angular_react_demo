import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="reports-container">
      <h1>Reports & Analytics</h1>
      
      <div class="reports-grid">
        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon>description</mat-icon>
            <mat-card-title>Trial Summary Report</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>Comprehensive overview of all clinical trials including status, enrollment, and key metrics.</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon>people</mat-icon>
            <mat-card-title>Participant Demographics</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>Detailed analysis of participant demographics across all active trials.</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon>trending_up</mat-icon>
            <mat-card-title>Enrollment Trends</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>Historical enrollment data and projections for ongoing trials.</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="report-card">
          <mat-card-header>
            <mat-icon>assessment</mat-icon>
            <mat-card-title>Compliance Report</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>Protocol compliance and regulatory adherence metrics.</p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .reports-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;

      h1 {
        margin-bottom: 24px;
        color: #333;
        font-size: 28px;
        font-weight: 500;
      }
    }

    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .report-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      mat-card-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;

        mat-icon {
          color: #1976d2;
          font-size: 32px;
          width: 32px;
          height: 32px;
        }

        mat-card-title {
          font-size: 18px;
          margin: 0;
        }
      }

      mat-card-content {
        p {
          color: #666;
          line-height: 1.6;
          margin: 0;
        }
      }
    }
  `]
})
export class ReportsComponent {}
