import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { MedicalRecord } from '../models/medical-record.model';
import { DataPersistenceService } from './data-persistence.service';

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private apiUrl = 'assets/data/medical-records.json';
  private recordsSubject = new BehaviorSubject<MedicalRecord[]>([]);
  public records$ = this.recordsSubject.asObservable();
  private initialized = false;

  constructor(
    private http: HttpClient,
    private dataService: DataPersistenceService
  ) {
    this.initializeData();
  }

  private initializeData(): void {
    if (!this.initialized) {
      this.http.get<MedicalRecord[]>(this.apiUrl).subscribe(data => {
        const currentData = this.dataService.getAll<any>('medicalRecords');
        if (currentData.length === 0) {
          this.dataService.loadInitialData({ medicalRecords: data });
        }
        this.refreshRecords();
        this.initialized = true;
      });
    }
  }

  private refreshRecords(): void {
    const records = this.dataService.getAll<MedicalRecord>('medicalRecords');
    this.recordsSubject.next(records);
  }

  getMedicalRecords(): Observable<MedicalRecord[]> {
    this.refreshRecords();
    return this.records$;
  }

  getMedicalRecordById(id: number): Observable<MedicalRecord | undefined> {
    return new Observable(observer => {
      const record = this.dataService.getById<MedicalRecord>('medicalRecords', id);
      observer.next(record);
      observer.complete();
    });
  }

  getMedicalRecordsByPatientId(patientId: number): Observable<MedicalRecord[]> {
    return new Observable(observer => {
      const records = this.dataService.getAll<MedicalRecord>('medicalRecords');
      const filtered = records.filter(r => r.patientId === patientId);
      observer.next(filtered);
      observer.complete();
    });
  }

  createMedicalRecord(record: Omit<MedicalRecord, 'id'>): Observable<MedicalRecord> {
    return new Observable(observer => {
      const newRecord = this.dataService.create<MedicalRecord>('medicalRecords', record as MedicalRecord);
      this.refreshRecords();
      observer.next(newRecord);
      observer.complete();
    });
  }

  updateMedicalRecord(id: number, updates: Partial<MedicalRecord>): Observable<MedicalRecord | null> {
    return new Observable(observer => {
      const updated = this.dataService.update<MedicalRecord>('medicalRecords', id, updates);
      this.refreshRecords();
      observer.next(updated);
      observer.complete();
    });
  }

  deleteMedicalRecord(id: number): Observable<boolean> {
    return new Observable(observer => {
      const deleted = this.dataService.delete('medicalRecords', id);
      this.refreshRecords();
      observer.next(deleted);
      observer.complete();
    });
  }
}

