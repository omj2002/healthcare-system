import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';
import { AppointmentService } from '../../services/appointment.service';
import { Doctor } from '../../models/doctor.model';
import { Appointment } from '../../models/appointment.model';

@Component({
  selector: 'app-doctor-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './doctor-detail.component.html',
  styleUrl: './doctor-detail.component.scss'
})
export class DoctorDetailComponent implements OnInit {
  doctor: Doctor | null = null;
  appointments: Appointment[] = [];
  doctorId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private doctorService: DoctorService,
    private appointmentService: AppointmentService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.doctorId = +params['id'];
      this.loadDoctorData();
    });
  }

  loadDoctorData(): void {
    this.doctorService.getDoctorById(this.doctorId).subscribe(doctor => {
      this.doctor = doctor || null;
    });

    this.appointmentService.getAppointmentsByDoctorId(this.doctorId).subscribe(appointments => {
      this.appointments = appointments;
    });
  }
}

