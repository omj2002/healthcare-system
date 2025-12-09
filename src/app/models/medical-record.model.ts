export interface Vitals {
  bloodPressure: string;
  heartRate: number;
  temperature: string;
  weight: string;
}

export interface Prescription {
  medication: string;
  dosage: string;
  duration: string;
}

export interface MedicalRecord {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  date: string;
  diagnosis: string;
  symptoms: string[];
  prescription: Prescription[];
  vitals: Vitals;
  notes: string;
}

