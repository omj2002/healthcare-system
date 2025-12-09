import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { Payment } from '../models/payment.model';
import { DataPersistenceService } from './data-persistence.service';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private paymentsSubject = new BehaviorSubject<Payment[]>([]);
  public payments$ = this.paymentsSubject.asObservable();

  constructor(private dataService: DataPersistenceService) {
    this.refreshPayments();
  }

  private refreshPayments(): void {
    const payments = this.dataService.getAll<Payment>('payments');
    this.paymentsSubject.next(payments);
  }

  getPayments(): Observable<Payment[]> {
    this.refreshPayments();
    return this.payments$;
  }

  getPaymentById(id: number): Observable<Payment | undefined> {
    return new Observable(observer => {
      const payment = this.dataService.getById<Payment>('payments', id);
      observer.next(payment);
      observer.complete();
    });
  }

  getPaymentsByPatientId(patientId: number): Observable<Payment[]> {
    return new Observable(observer => {
      const payments = this.dataService.getAll<Payment>('payments');
      const filtered = payments.filter(p => p.patientId === patientId);
      observer.next(filtered);
      observer.complete();
    });
  }

  getPaymentsByAppointmentId(appointmentId: number): Observable<Payment[]> {
    return new Observable(observer => {
      const payments = this.dataService.getAll<Payment>('payments');
      const filtered = payments.filter(p => p.appointmentId === appointmentId);
      observer.next(filtered);
      observer.complete();
    });
  }

  createPayment(payment: Omit<Payment, 'id'>): Observable<Payment> {
    return new Observable(observer => {
      const newPayment = this.dataService.create<Payment>('payments', payment as Payment);
      this.refreshPayments();
      observer.next(newPayment);
      observer.complete();
    });
  }

  updatePayment(id: number, updates: Partial<Payment>): Observable<Payment | null> {
    return new Observable(observer => {
      const updated = this.dataService.update<Payment>('payments', id, updates);
      this.refreshPayments();
      observer.next(updated);
      observer.complete();
    });
  }

  deletePayment(id: number): Observable<boolean> {
    return new Observable(observer => {
      const deleted = this.dataService.delete('payments', id);
      this.refreshPayments();
      observer.next(deleted);
      observer.complete();
    });
  }
}

