export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
  emergencyContact: EmergencyContact;
  medicalHistory: string[];
  allergies: string[];
  registrationDate: string;
}

