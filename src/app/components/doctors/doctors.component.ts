import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './doctors.component.html',
  styleUrl: './doctors.component.scss'
})
export class DoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  filteredDoctors: Doctor[] = [];
  searchTerm: string = '';
  selectedSpecialization: string = 'all';
  showForm: boolean = false;
  editingDoctor: Doctor | null = null;
  doctorForm: FormGroup;

  constructor(
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.doctorForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadDoctors();
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      specialization: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      experience: ['', [Validators.required, Validators.min(0)]],
      qualifications: ['', Validators.required],
      department: ['', Validators.required],
      availability: ['', Validators.required],
      consultationFee: ['', [Validators.required, Validators.min(0)]]
    });
  }

  loadDoctors(): void {
    this.doctorService.getDoctors().subscribe(data => {
      this.doctors = data;
      this.filteredDoctors = data;
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  onSpecializationChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = this.doctors;

    if (this.selectedSpecialization !== 'all') {
      filtered = filtered.filter(d => 
        d.specialization.toLowerCase() === this.selectedSpecialization.toLowerCase()
      );
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(term) ||
        doctor.specialization.toLowerCase().includes(term) ||
        doctor.department.toLowerCase().includes(term) ||
        doctor.email.toLowerCase().includes(term)
      );
    }

    this.filteredDoctors = filtered;
  }

  getUniqueSpecializations(): string[] {
    return [...new Set(this.doctors.map(d => d.specialization))];
  }

  openAddForm(): void {
    this.editingDoctor = null;
    this.doctorForm.reset();
    this.showForm = true;
  }

  openEditForm(doctor: Doctor): void {
    this.editingDoctor = doctor;
    this.doctorForm.patchValue({
      name: doctor.name,
      specialization: doctor.specialization,
      email: doctor.email,
      phone: doctor.phone,
      experience: doctor.experience,
      qualifications: doctor.qualifications.join(', '),
      department: doctor.department,
      availability: doctor.availability,
      consultationFee: doctor.consultationFee
    });
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingDoctor = null;
    this.doctorForm.reset();
  }

  saveDoctor(): void {
    if (this.doctorForm.valid) {
      const formValue = this.doctorForm.value;
      const doctorData: Omit<Doctor, 'id'> = {
        name: formValue.name,
        specialization: formValue.specialization,
        email: formValue.email,
        phone: formValue.phone,
        experience: parseInt(formValue.experience),
        qualifications: formValue.qualifications.split(',').map((s: string) => s.trim()),
        department: formValue.department,
        availability: formValue.availability,
        consultationFee: parseFloat(formValue.consultationFee)
      };

      if (this.editingDoctor) {
        this.doctorService.updateDoctor(this.editingDoctor.id, doctorData).subscribe(() => {
          this.loadDoctors();
          this.closeForm();
        });
      } else {
        this.doctorService.createDoctor(doctorData).subscribe(() => {
          this.loadDoctors();
          this.closeForm();
        });
      }
    }
  }

  deleteDoctor(id: number): void {
    if (confirm('Are you sure you want to delete this doctor?')) {
      this.doctorService.deleteDoctor(id).subscribe(() => {
        this.loadDoctors();
      });
    }
  }
}
