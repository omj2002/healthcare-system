import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { AppointmentService } from '../../services/appointment.service';
import { MedicalRecordService } from '../../services/medical-record.service';
import { Patient } from '../../models/patient.model';
import { Appointment } from '../../models/appointment.model';
import { MedicalRecord } from '../../models/medical-record.model';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './patient-detail.component.html',
  styleUrl: './patient-detail.component.scss'
})
export class PatientDetailComponent implements OnInit {
  patient: Patient | null = null;
  appointments: Appointment[] = [];
  medicalRecords: MedicalRecord[] = [];
  patientId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private patientService: PatientService,
    private appointmentService: AppointmentService,
    private medicalRecordService: MedicalRecordService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.patientId = +params['id'];
      this.loadPatientData();
    });
  }

  loadPatientData(): void {
    this.patientService.getPatientById(this.patientId).subscribe(patient => {
      this.patient = patient || null;
    });

    this.appointmentService.getAppointmentsByPatientId(this.patientId).subscribe(appointments => {
      this.appointments = appointments;
    });

    this.medicalRecordService.getMedicalRecordsByPatientId(this.patientId).subscribe(records => {
      this.medicalRecords = records;
    });
  }
}

