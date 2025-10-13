import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { Trial, TrialStats } from '../models';

@Injectable({
  providedIn: 'root'
})
export class TrialService {
  private apiUrl = 'http://localhost:3000/trials';
  private trialsSubject = new BehaviorSubject<Trial[]>([]);
  public trials$ = this.trialsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadTrials();
  }

  loadTrials(): void {
    this.http.get<Trial[]>(this.apiUrl).subscribe(trials => {
      this.trialsSubject.next(trials);
    });
  }

  getTrials(): Observable<Trial[]> {
    return this.http.get<Trial[]>(this.apiUrl);
  }

  getTrial(id: string): Observable<Trial> {
    return this.http.get<Trial>(`${this.apiUrl}/${id}`);
  }

  createTrial(trial: Omit<Trial, 'id' | 'createdAt' | 'updatedAt'>): Observable<Trial> {
    const newTrial = {
      ...trial,
      id: `trial-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return this.http.post<Trial>(this.apiUrl, newTrial);
  }

  updateTrial(id: string, trial: Partial<Trial>): Observable<Trial> {
    const updatedTrial = {
      ...trial,
      updatedAt: new Date().toISOString()
    };
    return this.http.patch<Trial>(`${this.apiUrl}/${id}`, updatedTrial);
  }

  deleteTrial(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getTrialStats(): Observable<TrialStats> {
    return this.getTrials().pipe(
      map(trials => {
        const activeTrials = trials.filter(t => t.status === 'active').length;
        const completedTrials = trials.filter(t => t.status === 'completed').length;
        const totalParticipants = trials.reduce((sum, t) => sum + t.currentEnrollment, 0);
        const completionRate = trials.length > 0 
          ? (completedTrials / trials.length) * 100 
          : 0;

        return {
          totalTrials: trials.length,
          activeTrials,
          completedTrials,
          totalParticipants,
          completionRate: Math.round(completionRate)
        };
      })
    );
  }
}
