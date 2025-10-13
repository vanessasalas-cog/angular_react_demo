import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { Chart, registerables } from 'chart.js';
import { TrialService } from '../../core/services/trial.service';
import { ParticipantService } from '../../core/services/participant.service';
import { TrialStats } from '../../core/models';
import { forkJoin } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    BaseChartDirective
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  stats: TrialStats | null = null;
  loading = true;

  // Chart configurations
  public trialStatusChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Active', 'Completed', 'Planning', 'Suspended'],
    datasets: [{
      data: [0, 0, 0, 0],
      backgroundColor: ['#1976d2', '#4caf50', '#ff9800', '#f44336'],
      hoverBackgroundColor: ['#1565c0', '#43a047', '#fb8c00', '#e53935']
    }]
  };

  public trialStatusChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      },
      title: {
        display: true,
        text: 'Trial Status Distribution'
      }
    }
  };

  public enrollmentChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [{
      label: 'Current Enrollment',
      data: [],
      backgroundColor: '#1976d2',
      borderColor: '#1565c0',
      borderWidth: 1
    }, {
      label: 'Target Enrollment',
      data: [],
      backgroundColor: '#e3f2fd',
      borderColor: '#90caf9',
      borderWidth: 1
    }]
  };

  public enrollmentChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      },
      title: {
        display: true,
        text: 'Trial Enrollment Progress'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  constructor(
    private trialService: TrialService,
    private participantService: ParticipantService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    forkJoin({
      stats: this.trialService.getTrialStats(),
      trials: this.trialService.getTrials()
    }).subscribe({
      next: ({ stats, trials }) => {
        this.stats = stats;

        // Update trial status chart
        const statusCounts = {
          active: trials.filter(t => t.status === 'active').length,
          completed: trials.filter(t => t.status === 'completed').length,
          planning: trials.filter(t => t.status === 'planning').length,
          suspended: trials.filter(t => t.status === 'suspended').length
        };
        this.trialStatusChartData.datasets[0].data = [
          statusCounts.active,
          statusCounts.completed,
          statusCounts.planning,
          statusCounts.suspended
        ];

        // Update enrollment chart (top 5 trials)
        const topTrials = trials.slice(0, 5);
        this.enrollmentChartData.labels = topTrials.map(t => t.name.substring(0, 20) + '...');
        this.enrollmentChartData.datasets[0].data = topTrials.map(t => t.currentEnrollment);
        this.enrollmentChartData.datasets[1].data = topTrials.map(t => t.targetEnrollment);

        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.loading = false;
      }
    });
  }
}
