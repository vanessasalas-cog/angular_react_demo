import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { TrialService } from '../../../core/services/trial.service';
import { ParticipantService } from '../../../core/services/participant.service';
import { Trial, Participant } from '../../../core/models';
import { StatusColorPipe } from '../../../shared/pipes/status-color.pipe';

@Component({
  selector: 'app-trial-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    StatusColorPipe
  ],
  templateUrl: './trial-detail.component.html',
  styleUrl: './trial-detail.component.scss'
})
export class TrialDetailComponent implements OnInit {
  trial: Trial | null = null;
  participants: Participant[] = [];
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private trialService: TrialService,
    private participantService: ParticipantService
  ) {}

  ngOnInit(): void {
    const trialId = this.route.snapshot.paramMap.get('id');
    if (trialId) {
      this.loadTrialDetails(trialId);
    }
  }

  loadTrialDetails(trialId: string): void {
    this.trialService.getTrial(trialId).subscribe({
      next: (trial) => {
        this.trial = trial;
        this.loadParticipants(trialId);
      },
      error: (error) => {
        console.error('Error loading trial:', error);
        this.loading = false;
      }
    });
  }

  loadParticipants(trialId: string): void {
    this.participantService.getParticipantsByTrial(trialId).subscribe({
      next: (participants) => {
        this.participants = participants;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading participants:', error);
        this.loading = false;
      }
    });
  }

  getEnrollmentPercentage(): number {
    if (!this.trial || this.trial.targetEnrollment === 0) return 0;
    return Math.round((this.trial.currentEnrollment / this.trial.targetEnrollment) * 100);
  }
}
