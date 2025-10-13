import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ParticipantService } from './participant.service';
import { Participant } from '../models';

describe('ParticipantService', () => {
  let service: ParticipantService;
  let httpMock: HttpTestingController;

  const mockParticipants: Participant[] = [
    {
      id: 'part-001',
      trialId: 'trial-001',
      participantNumber: 'P001',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1980-01-01',
      gender: 'male',
      email: 'john@example.com',
      phone: '555-1234',
      enrollmentDate: '2024-01-15',
      status: 'active',
      visits: [],
      createdAt: '2024-01-15T00:00:00Z',
      updatedAt: '2024-01-15T00:00:00Z'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ParticipantService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ParticipantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch participants', () => {
    service.getParticipants().subscribe(participants => {
      expect(participants).toEqual(mockParticipants);
      expect(participants.length).toBe(1);
    });

    const req = httpMock.expectOne('http://localhost:3000/participants');
    expect(req.request.method).toBe('GET');
    req.flush(mockParticipants);
  });

  it('should fetch participants by trial', () => {
    const trialId = 'trial-001';

    service.getParticipantsByTrial(trialId).subscribe(participants => {
      expect(participants).toEqual(mockParticipants);
    });

    const req = httpMock.expectOne(`http://localhost:3000/participants?trialId=${trialId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockParticipants);
  });
});
