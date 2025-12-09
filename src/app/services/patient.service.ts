import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Patient } from '../models/patient.model';
import { DataPersistenceService } from './data-persistence.service';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrl = 'assets/data/patients.json';
  private patientsSubject = new BehaviorSubject<Patient[]>([]);
  public patients$ = this.patientsSubject.asObservable();
  private initialized = false;

  constructor(
    private http: HttpClient,
    private dataService: DataPersistenceService
  ) {
    this.initializeData();
  }

  private initializeData(): void {
    if (!this.initialized) {
      this.http.get<Patient[]>(this.apiUrl).subscribe(data => {
        this.dataService.loadInitialData({ patients: data });
        this.refreshPatients();
        this.initialized = true;
      });
    }
  }

  private refreshPatients(): void {
    const patients = this.dataService.getAll<Patient>('patients');
    this.patientsSubject.next(patients);
  }

  getPatients(): Observable<Patient[]> {
    this.refreshPatients();
    return this.patients$;
  }

  getPatientById(id: number): Observable<Patient | undefined> {
    return new Observable(observer => {
      const patient = this.dataService.getById<Patient>('patients', id);
      observer.next(patient);
      observer.complete();
    });
  }

  createPatient(patient: Omit<Patient, 'id'>): Observable<Patient> {
    return new Observable(observer => {
      const newPatient = this.dataService.create<Patient>('patients', patient as Patient);
      this.refreshPatients();
      observer.next(newPatient);
      observer.complete();
    });
  }

  updatePatient(id: number, updates: Partial<Patient>): Observable<Patient | null> {
    return new Observable(observer => {
      const updated = this.dataService.update<Patient>('patients', id, updates);
      this.refreshPatients();
      observer.next(updated);
      observer.complete();
    });
  }

  deletePatient(id: number): Observable<boolean> {
    return new Observable(observer => {
      const deleted = this.dataService.delete('patients', id);
      this.refreshPatients();
      observer.next(deleted);
      observer.complete();
    });
  }
}

