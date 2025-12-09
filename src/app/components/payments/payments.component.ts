import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PaymentService } from '../../services/payment.service';
import { AppointmentService } from '../../services/appointment.service';
import { Payment } from '../../models/payment.model';
import { Appointment } from '../../models/appointment.model';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.scss'
})
export class PaymentsComponent implements OnInit {
  payments: Payment[] = [];
  filteredPayments: Payment[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  showForm: boolean = false;
  editingPayment: Payment | null = null;
  paymentForm: FormGroup;
  appointments: Appointment[] = [];

  constructor(
    private paymentService: PaymentService,
    private appointmentService: AppointmentService,
    private fb: FormBuilder
  ) {
    this.paymentForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadPayments();
    this.loadAppointments();
  }

  createForm(): FormGroup {
    return this.fb.group({
      appointmentId: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      paymentDate: ['', Validators.required],
      paymentMethod: ['', Validators.required],
      status: ['Pending', Validators.required],
      transactionId: [''],
      notes: ['']
    });
  }

  loadPayments(): void {
    this.paymentService.getPayments().subscribe(data => {
      this.payments = data.sort((a, b) => 
        new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
      );
      this.filteredPayments = this.payments;
    });
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe(data => {
      this.appointments = data.filter(a => a.status === 'Completed' || a.status === 'Scheduled');
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = this.payments;

    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.status.toLowerCase() === this.statusFilter.toLowerCase()
      );
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(payment =>
        payment.patientName.toLowerCase().includes(term) ||
        payment.doctorName.toLowerCase().includes(term) ||
        payment.transactionId?.toLowerCase().includes(term) ||
        payment.paymentMethod.toLowerCase().includes(term)
      );
    }

    this.filteredPayments = filtered;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  openAddForm(): void {
    this.editingPayment = null;
    this.paymentForm.reset({ status: 'Pending', paymentDate: new Date().toISOString().split('T')[0] });
    this.showForm = true;
  }

  openEditForm(payment: Payment): void {
    this.editingPayment = payment;
    this.paymentForm.patchValue({
      appointmentId: payment.appointmentId,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      paymentMethod: payment.paymentMethod,
      status: payment.status,
      transactionId: payment.transactionId || '',
      notes: payment.notes || ''
    });
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingPayment = null;
    this.paymentForm.reset();
  }

  onAppointmentChange(): void {
    const appointmentId = this.paymentForm.get('appointmentId')?.value;
    const appointment = this.appointments.find(a => a.id === appointmentId);
    if (appointment) {
      // Auto-fill patient and doctor info
      const doctor = this.appointments.find(a => a.id === appointmentId);
      // Note: In a real app, you'd fetch doctor's consultation fee
    }
  }

  savePayment(): void {
    if (this.paymentForm.valid) {
      const formValue = this.paymentForm.value;
      const appointment = this.appointments.find(a => a.id === formValue.appointmentId);

      if (!appointment) {
        alert('Please select a valid appointment');
        return;
      }

      const paymentData: Omit<Payment, 'id'> = {
        appointmentId: formValue.appointmentId,
        patientId: appointment.patientId,
        patientName: appointment.patientName,
        doctorId: appointment.doctorId,
        doctorName: appointment.doctorName,
        amount: parseFloat(formValue.amount),
        paymentDate: formValue.paymentDate,
        paymentMethod: formValue.paymentMethod as Payment['paymentMethod'],
        status: formValue.status as Payment['status'],
        transactionId: formValue.transactionId || undefined,
        notes: formValue.notes || undefined
      };

      if (this.editingPayment) {
        this.paymentService.updatePayment(this.editingPayment.id, paymentData).subscribe(() => {
          this.loadPayments();
          this.closeForm();
        });
      } else {
        this.paymentService.createPayment(paymentData).subscribe(() => {
          this.loadPayments();
          this.closeForm();
        });
      }
    }
  }

  deletePayment(id: number): void {
    if (confirm('Are you sure you want to delete this payment record?')) {
      this.paymentService.deletePayment(id).subscribe(() => {
        this.loadPayments();
      });
    }
  }

  getTotalRevenue(): number {
    return this.payments
      .filter(p => p.status === 'Completed')
      .reduce((sum, p) => sum + p.amount, 0);
  }

  getPendingAmount(): number {
    return this.payments
      .filter(p => p.status === 'Pending')
      .reduce((sum, p) => sum + p.amount, 0);
  }
}

