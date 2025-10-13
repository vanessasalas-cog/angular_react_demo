import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { Participant, Visit } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ParticipantService {
  private apiUrl = 'http://localhost:3000/participants';
  private visitsUrl = 'http://localhost:3000/visits';

  constructor(private http: HttpClient) {}

  getParticipants(): Observable<Participant[]> {
    return this.http.get<Participant[]>(this.apiUrl);
  }

  getParticipant(id: string): Observable<Participant> {
    return forkJoin({
      participant: this.http.get<Participant>(`${this.apiUrl}/${id}`),
      visits: this.getParticipantVisits(id)
    }).pipe(
      map(({ participant, visits }) => ({
        ...participant,
        visits
      }))
    );
  }

  getParticipantsByTrial(trialId: string): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.apiUrl}?trialId=${trialId}`);
  }

  createParticipant(participant: Omit<Participant, 'id' | 'createdAt' | 'updatedAt' | 'visits'>): Observable<Participant> {
    const newParticipant = {
      ...participant,
      id: `part-${Date.now()}`,
      visits: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return this.http.post<Participant>(this.apiUrl, newParticipant);
  }

  updateParticipant(id: string, participant: Partial<Participant>): Observable<Participant> {
    const updatedParticipant = {
      ...participant,
      updatedAt: new Date().toISOString()
    };
    return this.http.patch<Participant>(`${this.apiUrl}/${id}`, updatedParticipant);
  }

  deleteParticipant(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Visit methods
  getParticipantVisits(participantId: string): Observable<Visit[]> {
    return this.http.get<Visit[]>(`${this.visitsUrl}?participantId=${participantId}`);
  }

  createVisit(visit: Omit<Visit, 'id'>): Observable<Visit> {
    const newVisit = {
      ...visit,
      id: `visit-${Date.now()}`
    };
    return this.http.post<Visit>(this.visitsUrl, newVisit);
  }

  updateVisit(id: string, visit: Partial<Visit>): Observable<Visit> {
    return this.http.patch<Visit>(`${this.visitsUrl}/${id}`, visit);
  }
}
