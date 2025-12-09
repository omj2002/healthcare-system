import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppointmentService } from '../../services/appointment.service';
import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { Appointment } from '../../models/appointment.model';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './appointments.component.html',
  styleUrl: './appointments.component.scss'
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  filteredAppointments: Appointment[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  showForm: boolean = false;
  editingAppointment: Appointment | null = null;
  appointmentForm: FormGroup;
  patients: Patient[] = [];
  doctors: Doctor[] = [];

  constructor(
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.appointmentForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadAppointments();
    this.loadPatients();
    this.loadDoctors();
  }

  createForm(): FormGroup {
    return this.fb.group({
      patientId: ['', Validators.required],
      doctorId: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      status: ['Scheduled', Validators.required],
      reason: ['', Validators.required],
      notes: ['']
    });
  }

  loadAppointments(): void {
    this.appointmentService.getAppointments().subscribe(data => {
      this.appointments = data.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      this.filteredAppointments = this.appointments;
    });
  }

  loadPatients(): void {
    this.patientService.getPatients().subscribe(data => {
      this.patients = data;
    });
  }

  loadDoctors(): void {
    this.doctorService.getDoctors().subscribe(data => {
      this.doctors = data;
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  onStatusChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = this.appointments;

    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(a => 
        a.status.toLowerCase() === this.statusFilter.toLowerCase()
      );
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(appointment =>
        appointment.patientName.toLowerCase().includes(term) ||
        appointment.doctorName.toLowerCase().includes(term) ||
        appointment.specialization.toLowerCase().includes(term) ||
        appointment.reason.toLowerCase().includes(term)
      );
    }

    this.filteredAppointments = filtered;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  openAddForm(): void {
    this.editingAppointment = null;
    this.appointmentForm.reset({ status: 'Scheduled' });
    this.showForm = true;
  }

  openEditForm(appointment: Appointment): void {
    this.editingAppointment = appointment;
    this.appointmentForm.patchValue({
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      reason: appointment.reason,
      notes: appointment.notes || ''
    });
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingAppointment = null;
    this.appointmentForm.reset();
  }

  saveAppointment(): void {
    if (this.appointmentForm.valid) {
      const formValue = this.appointmentForm.value;
      const selectedPatient = this.patients.find(p => p.id === formValue.patientId);
      const selectedDoctor = this.doctors.find(d => d.id === formValue.doctorId);

      const appointmentData: Omit<Appointment, 'id'> = {
        patientId: formValue.patientId,
        patientName: selectedPatient?.name || '',
        doctorId: formValue.doctorId,
        doctorName: selectedDoctor?.name || '',
        specialization: selectedDoctor?.specialization || '',
        date: formValue.date,
        time: formValue.time,
        status: formValue.status as 'Scheduled' | 'Completed' | 'Cancelled',
        reason: formValue.reason,
        notes: formValue.notes || ''
      };

      if (this.editingAppointment) {
        this.appointmentService.updateAppointment(this.editingAppointment.id, appointmentData).subscribe(() => {
          this.loadAppointments();
          this.closeForm();
        });
      } else {
        this.appointmentService.createAppointment(appointmentData).subscribe(() => {
          this.loadAppointments();
          this.closeForm();
        });
      }
    }
  }

  deleteAppointment(id: number): void {
    if (confirm('Are you sure you want to delete this appointment?')) {
      this.appointmentService.deleteAppointment(id).subscribe(() => {
        this.loadAppointments();
      });
    }
  }
}
