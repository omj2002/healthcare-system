import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Appointment } from '../models/appointment.model';
import { DataPersistenceService } from './data-persistence.service';
import { PatientService } from './patient.service';
import { DoctorService } from './doctor.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = 'assets/data/appointments.json';
  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$ = this.appointmentsSubject.asObservable();
  private initialized = false;

  constructor(
    private http: HttpClient,
    private dataService: DataPersistenceService,
    private patientService: PatientService,
    private doctorService: DoctorService
  ) {
    this.initializeData();
  }

  private initializeData(): void {
    if (!this.initialized) {
      this.http.get<Appointment[]>(this.apiUrl).subscribe(data => {
        const currentData = this.dataService.getAll<any>('appointments');
        if (currentData.length === 0) {
          this.dataService.loadInitialData({ appointments: data });
        }
        this.refreshAppointments();
        this.initialized = true;
      });
    }
  }

  private refreshAppointments(): void {
    const appointments = this.dataService.getAll<Appointment>('appointments');
    this.appointmentsSubject.next(appointments);
  }

  getAppointments(): Observable<Appointment[]> {
    this.refreshAppointments();
    return this.appointments$;
  }

  getAppointmentById(id: number): Observable<Appointment | undefined> {
    return new Observable(observer => {
      const appointment = this.dataService.getById<Appointment>('appointments', id);
      observer.next(appointment);
      observer.complete();
    });
  }

  getAppointmentsByPatientId(patientId: number): Observable<Appointment[]> {
    return new Observable(observer => {
      const appointments = this.dataService.getAll<Appointment>('appointments');
      const filtered = appointments.filter(a => a.patientId === patientId);
      observer.next(filtered);
      observer.complete();
    });
  }

  getAppointmentsByDoctorId(doctorId: number): Observable<Appointment[]> {
    return new Observable(observer => {
      const appointments = this.dataService.getAll<Appointment>('appointments');
      const filtered = appointments.filter(a => a.doctorId === doctorId);
      observer.next(filtered);
      observer.complete();
    });
  }

  createAppointment(appointment: Omit<Appointment, 'id'>): Observable<Appointment> {
    return new Observable(observer => {
      // Get patient and doctor names
      this.patientService.getPatientById(appointment.patientId).subscribe(patient => {
        this.doctorService.getDoctorById(appointment.doctorId).subscribe(doctor => {
          const newAppointment: Appointment = {
            ...appointment,
            patientName: patient?.name || appointment.patientName,
            doctorName: doctor?.name || appointment.doctorName,
            specialization: doctor?.specialization || appointment.specialization
          } as Appointment;
          const created = this.dataService.create<Appointment>('appointments', newAppointment);
          this.refreshAppointments();
          observer.next(created);
          observer.complete();
        });
      });
    });
  }

  updateAppointment(id: number, updates: Partial<Appointment>): Observable<Appointment | null> {
    return new Observable(observer => {
      const updated = this.dataService.update<Appointment>('appointments', id, updates);
      this.refreshAppointments();
      observer.next(updated);
      observer.complete();
    });
  }

  deleteAppointment(id: number): Observable<boolean> {
    return new Observable(observer => {
      const deleted = this.dataService.delete('appointments', id);
      this.refreshAppointments();
      observer.next(deleted);
      observer.complete();
    });
  }
}

