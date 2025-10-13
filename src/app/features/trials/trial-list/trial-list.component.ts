import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TrialService } from '../../../core/services/trial.service';
import { Trial } from '../../../core/models';
import { StatusColorPipe } from '../../../shared/pipes/status-color.pipe';

@Component({
  selector: 'app-trial-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    StatusColorPipe
  ],
  templateUrl: './trial-list.component.html',
  styleUrl: './trial-list.component.scss'
})
export class TrialListComponent implements OnInit {
  displayedColumns: string[] = ['name', 'phase', 'status', 'enrollment', 'startDate', 'principalInvestigator', 'actions'];
  dataSource = new MatTableDataSource<Trial>();
  loading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private trialService: TrialService) {}

  ngOnInit(): void {
    this.loadTrials();
  }

  loadTrials(): void {
    this.trialService.getTrials().subscribe({
      next: (trials) => {
        this.dataSource.data = trials;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading trials:', error);
        this.loading = false;
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getEnrollmentPercentage(trial: Trial): number {
    return trial.targetEnrollment > 0 
      ? Math.round((trial.currentEnrollment / trial.targetEnrollment) * 100)
      : 0;
  }
}
