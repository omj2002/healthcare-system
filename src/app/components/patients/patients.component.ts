import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './patients.component.html',
  styleUrl: './patients.component.scss'
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  searchTerm: string = '';
  showForm: boolean = false;
  editingPatient: Patient | null = null;
  patientForm: FormGroup;

  constructor(
    private patientService: PatientService,
    private fb: FormBuilder
  ) {
    this.patientForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(1), Validators.max(150)]],
      gender: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      bloodGroup: ['', Validators.required],
      emergencyContactName: ['', Validators.required],
      emergencyContactPhone: ['', Validators.required],
      emergencyContactRelation: ['', Validators.required],
      medicalHistory: [''],
      allergies: ['']
    });
  }

  loadPatients(): void {
    this.patientService.getPatients().subscribe(data => {
      this.patients = data;
      this.filteredPatients = data;
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredPatients = this.patients;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredPatients = this.patients.filter(patient =>
      patient.name.toLowerCase().includes(term) ||
      patient.email.toLowerCase().includes(term) ||
      patient.phone.includes(term) ||
      patient.bloodGroup.toLowerCase().includes(term)
    );
  }

  openAddForm(): void {
    this.editingPatient = null;
    this.patientForm.reset();
    this.showForm = true;
  }

  openEditForm(patient: Patient): void {
    this.editingPatient = patient;
    this.patientForm.patchValue({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      email: patient.email,
      phone: patient.phone,
      address: patient.address,
      bloodGroup: patient.bloodGroup,
      emergencyContactName: patient.emergencyContact.name,
      emergencyContactPhone: patient.emergencyContact.phone,
      emergencyContactRelation: patient.emergencyContact.relation,
      medicalHistory: patient.medicalHistory.join(', '),
      allergies: patient.allergies.join(', ')
    });
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingPatient = null;
    this.patientForm.reset();
  }

  savePatient(): void {
    if (this.patientForm.valid) {
      const formValue = this.patientForm.value;
      const patientData: Omit<Patient, 'id'> = {
        name: formValue.name,
        age: parseInt(formValue.age),
        gender: formValue.gender,
        email: formValue.email,
        phone: formValue.phone,
        address: formValue.address,
        bloodGroup: formValue.bloodGroup,
        emergencyContact: {
          name: formValue.emergencyContactName,
          phone: formValue.emergencyContactPhone,
          relation: formValue.emergencyContactRelation
        },
        medicalHistory: formValue.medicalHistory ? formValue.medicalHistory.split(',').map((s: string) => s.trim()) : [],
        allergies: formValue.allergies ? formValue.allergies.split(',').map((s: string) => s.trim()) : [],
        registrationDate: this.editingPatient?.registrationDate || new Date().toISOString().split('T')[0]
      };

      if (this.editingPatient) {
        this.patientService.updatePatient(this.editingPatient.id, patientData).subscribe(() => {
          this.loadPatients();
          this.closeForm();
        });
      } else {
        this.patientService.createPatient(patientData).subscribe(() => {
          this.loadPatients();
          this.closeForm();
        });
      }
    }
  }

  deletePatient(id: number): void {
    if (confirm('Are you sure you want to delete this patient?')) {
      this.patientService.deletePatient(id).subscribe(() => {
        this.loadPatients();
      });
    }
  }
}

