import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ParticipantService } from '../../core/services/participant.service';
import { Participant } from '../../core/models';
import { StatusColorPipe } from '../../shared/pipes/status-color.pipe';

@Component({
  selector: 'app-participant-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    StatusColorPipe
  ],
  template: `
    <div class="participant-list-container">
      <h1>Participants</h1>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading" class="table-container">
        <table mat-table [dataSource]="dataSource" class="participants-table">
          
          <ng-container matColumnDef="participantNumber">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let participant">{{ participant.participantNumber }}</td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let participant">
              {{ participant.firstName }} {{ participant.lastName }}
            </td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let participant">{{ participant.email }}</td>
          </ng-container>

          <ng-container matColumnDef="enrollmentDate">
            <th mat-header-cell *matHeaderCellDef>Enrollment Date</th>
            <td mat-cell *matCellDef="let participant">
              {{ participant.enrollmentDate | date:'mediumDate' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let participant">
              <mat-chip [color]="participant.status | statusColor" highlighted>
                {{ participant.status | titlecase }}
              </mat-chip>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .participant-list-container {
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

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }

    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .participants-table {
      width: 100%;

      th {
        background-color: #f5f5f5;
        font-weight: 600;
        color: #333;
      }
    }
  `]
})
export class ParticipantListComponent implements OnInit {
  displayedColumns: string[] = ['participantNumber', 'name', 'email', 'enrollmentDate', 'status'];
  dataSource = new MatTableDataSource<Participant>();
  loading = true;

  constructor(private participantService: ParticipantService) {}

  ngOnInit(): void {
    this.participantService.getParticipants().subscribe({
      next: (participants) => {
        this.dataSource.data = participants;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading participants:', error);
        this.loading = false;
      }
    });
  }
}
