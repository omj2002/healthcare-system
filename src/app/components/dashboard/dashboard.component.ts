import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { DoctorService } from '../../services/doctor.service';
import { AppointmentService } from '../../services/appointment.service';
import { MedicalRecordService } from '../../services/medical-record.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  totalPatients: number = 0;
  totalDoctors: number = 0;
  totalAppointments: number = 0;
  totalMedicalRecords: number = 0;
  upcomingAppointments: any[] = [];
  recentRecords: any[] = [];

  constructor(
    private patientService: PatientService,
    private doctorService: DoctorService,
    private appointmentService: AppointmentService,
    private medicalRecordService: MedicalRecordService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.patientService.getPatients().subscribe(patients => {
      this.totalPatients = patients.length;
    });

    this.doctorService.getDoctors().subscribe(doctors => {
      this.totalDoctors = doctors.length;
    });

    this.appointmentService.getAppointments().subscribe(appointments => {
      this.totalAppointments = appointments.length;
      this.upcomingAppointments = appointments
        .filter(a => a.status === 'Scheduled')
        .slice(0, 5)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });

    this.medicalRecordService.getMedicalRecords().subscribe(records => {
      this.totalMedicalRecords = records.length;
      this.recentRecords = records
        .slice(0, 5)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  }
}

