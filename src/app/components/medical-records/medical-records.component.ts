import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MedicalRecordService } from '../../services/medical-record.service';
import { MedicalRecord } from '../../models/medical-record.model';

@Component({
  selector: 'app-medical-records',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './medical-records.component.html',
  styleUrl: './medical-records.component.scss'
})
export class MedicalRecordsComponent implements OnInit {
  medicalRecords: MedicalRecord[] = [];
  filteredRecords: MedicalRecord[] = [];
  searchTerm: string = '';

  constructor(private medicalRecordService: MedicalRecordService) {}

  ngOnInit(): void {
    this.loadMedicalRecords();
  }

  loadMedicalRecords(): void {
    this.medicalRecordService.getMedicalRecords().subscribe(data => {
      this.medicalRecords = data.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      this.filteredRecords = this.medicalRecords;
    });
  }

  onSearch(): void {
    if (!this.searchTerm.trim()) {
      this.filteredRecords = this.medicalRecords;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredRecords = this.medicalRecords.filter(record =>
      record.patientName.toLowerCase().includes(term) ||
      record.doctorName.toLowerCase().includes(term) ||
      record.diagnosis.toLowerCase().includes(term) ||
      record.symptoms.some(s => s.toLowerCase().includes(term))
    );
  }
}

