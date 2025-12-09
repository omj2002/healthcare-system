import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Doctor } from '../models/doctor.model';
import { DataPersistenceService } from './data-persistence.service';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = 'assets/data/doctors.json';
  private doctorsSubject = new BehaviorSubject<Doctor[]>([]);
  public doctors$ = this.doctorsSubject.asObservable();
  private initialized = false;

  constructor(
    private http: HttpClient,
    private dataService: DataPersistenceService
  ) {
    this.initializeData();
  }

  private initializeData(): void {
    if (!this.initialized) {
      this.http.get<Doctor[]>(this.apiUrl).subscribe(data => {
        const currentData = this.dataService.getAll<any>('doctors');
        if (currentData.length === 0) {
          this.dataService.loadInitialData({ doctors: data });
        }
        this.refreshDoctors();
        this.initialized = true;
      });
    }
  }

  private refreshDoctors(): void {
    const doctors = this.dataService.getAll<Doctor>('doctors');
    this.doctorsSubject.next(doctors);
  }

  getDoctors(): Observable<Doctor[]> {
    this.refreshDoctors();
    return this.doctors$;
  }

  getDoctorById(id: number): Observable<Doctor | undefined> {
    return new Observable(observer => {
      const doctor = this.dataService.getById<Doctor>('doctors', id);
      observer.next(doctor);
      observer.complete();
    });
  }

  getDoctorsBySpecialization(specialization: string): Observable<Doctor[]> {
    return new Observable(observer => {
      const doctors = this.dataService.getAll<Doctor>('doctors');
      const filtered = doctors.filter(d => 
        d.specialization.toLowerCase().includes(specialization.toLowerCase())
      );
      observer.next(filtered);
      observer.complete();
    });
  }

  createDoctor(doctor: Omit<Doctor, 'id'>): Observable<Doctor> {
    return new Observable(observer => {
      const newDoctor = this.dataService.create<Doctor>('doctors', doctor as Doctor);
      this.refreshDoctors();
      observer.next(newDoctor);
      observer.complete();
    });
  }

  updateDoctor(id: number, updates: Partial<Doctor>): Observable<Doctor | null> {
    return new Observable(observer => {
      const updated = this.dataService.update<Doctor>('doctors', id, updates);
      this.refreshDoctors();
      observer.next(updated);
      observer.complete();
    });
  }

  deleteDoctor(id: number): Observable<boolean> {
    return new Observable(observer => {
      const deleted = this.dataService.delete('doctors', id);
      this.refreshDoctors();
      observer.next(deleted);
      observer.complete();
    });
  }
}

