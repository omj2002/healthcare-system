export interface Payment {
  id: number;
  appointmentId: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  amount: number;
  paymentDate: string;
  paymentMethod: 'Cash' | 'Credit Card' | 'Debit Card' | 'Online Transfer' | 'Insurance';
  status: 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  transactionId?: string;
  notes?: string;
}

