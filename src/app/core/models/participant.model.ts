export type ParticipantStatus = 'enrolled' | 'active' | 'completed' | 'withdrawn' | 'screening';
export type Gender = 'male' | 'female' | 'other' | 'prefer-not-to-say';

export interface Participant {
  id: string;
  trialId: string;
  participantNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  email: string;
  phone: string;
  enrollmentDate: string;
  status: ParticipantStatus;
  completionDate?: string;
  withdrawalReason?: string;
  visits: Visit[];
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  participantId: string;
  visitNumber: number;
  visitDate: string;
  visitType: string;
  status: 'scheduled' | 'completed' | 'missed' | 'cancelled';
  notes?: string;
  vitalSigns?: VitalSigns;
}

export interface VitalSigns {
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
}
