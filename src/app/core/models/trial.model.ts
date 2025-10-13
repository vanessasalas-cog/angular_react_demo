export type TrialStatus = 'planning' | 'active' | 'completed' | 'suspended';
export type TrialPhase = 'Phase I' | 'Phase II' | 'Phase III' | 'Phase IV';

export interface Trial {
  id: string;
  name: string;
  status: TrialStatus;
  phase: TrialPhase;
  startDate: string;
  endDate: string;
  description: string;
  principalInvestigator: string;
  targetEnrollment: number;
  currentEnrollment: number;
  location: string;
  sponsor: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrialStats {
  totalTrials: number;
  activeTrials: number;
  completedTrials: number;
  totalParticipants: number;
  completionRate: number;
}
