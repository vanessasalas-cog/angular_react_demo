import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TrialService } from './trial.service';
import { Trial } from '../models';

describe('TrialService', () => {
  let service: TrialService;
  let httpMock: HttpTestingController;

  const mockTrials: Trial[] = [
    {
      id: 'trial-001',
      name: 'Test Trial',
      status: 'active',
      phase: 'Phase III',
      startDate: '2024-01-01',
      endDate: '2025-12-31',
      description: 'Test description',
      principalInvestigator: 'Dr. Test',
      targetEnrollment: 100,
      currentEnrollment: 50,
      location: 'Test Location',
      sponsor: 'Test Sponsor',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TrialService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(TrialService);
    httpMock = TestBed.inject(HttpTestingController);
    
    // Handle the initial loadTrials() call in constructor
    const initialReq = httpMock.expectOne('http://localhost:3000/trials');
    initialReq.flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch trials', () => {
    service.getTrials().subscribe(trials => {
      expect(trials).toEqual(mockTrials);
      expect(trials.length).toBe(1);
    });

    const req = httpMock.expectOne('http://localhost:3000/trials');
    expect(req.request.method).toBe('GET');
    req.flush(mockTrials);
  });

  it('should fetch a single trial by id', () => {
    const trialId = 'trial-001';

    service.getTrial(trialId).subscribe(trial => {
      expect(trial).toEqual(mockTrials[0]);
      expect(trial.id).toBe(trialId);
    });

    const req = httpMock.expectOne(`http://localhost:3000/trials/${trialId}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTrials[0]);
  });

  it('should calculate trial stats correctly', () => {
    service.getTrialStats().subscribe(stats => {
      expect(stats.totalTrials).toBe(1);
      expect(stats.activeTrials).toBe(1);
      expect(stats.totalParticipants).toBe(50);
    });

    const req = httpMock.expectOne('http://localhost:3000/trials');
    req.flush(mockTrials);
  });
});
