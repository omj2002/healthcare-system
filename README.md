# Healthcare Management System

A fully functional dynamic healthcare management system built with Angular 18, featuring standalone components, SCSS styling, and JSON-based data storage.

## Features

- **Dashboard**: Overview of patients, doctors, appointments, and medical records
- **Patient Management**: View and search patients with detailed information
- **Doctor Management**: Browse doctors by specialization with filtering
- **Appointment Management**: Track and filter appointments by status
- **Medical Records**: View comprehensive medical records with prescriptions and vitals
- **Modern UI**: Beautiful, responsive design with gradient cards and smooth animations
- **Search & Filter**: Advanced search and filtering capabilities across all modules

## Technology Stack

- **Angular 18**: Latest version with standalone components
- **SCSS**: Modern styling with variables and mixins
- **JSON Data**: All data stored in JSON files under `src/assets/data/`
- **RxJS**: Reactive programming for data handling
- **TypeScript**: Type-safe development

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/          # Dashboard component
│   │   ├── patients/          # Patient list component
│   │   ├── patient-detail/    # Patient detail view
│   │   ├── doctors/           # Doctor list component
│   │   ├── doctor-detail/     # Doctor detail view
│   │   ├── appointments/      # Appointments component
│   │   ├── medical-records/   # Medical records component
│   │   └── navigation/        # Navigation component
│   ├── models/                # TypeScript interfaces
│   ├── services/              # Data services
│   └── app.routes.ts          # Routing configuration
├── assets/
│   └── data/
│       ├── patients.json
│       ├── doctors.json
│       ├── appointments.json
│       └── medical-records.json
└── styles.scss                # Global styles
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd healthcare-system
```

2. Install dependencies:
```bash
npm install
```

### Development Server

Run `ng serve` or `npm start` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

```bash
npm start
```

### Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

```bash
npm run build
```

## Data Structure

All data is stored in JSON files located in `src/assets/data/`:

- **patients.json**: Patient information including personal details, medical history, and allergies
- **doctors.json**: Doctor profiles with specialization, qualifications, and availability
- **appointments.json**: Appointment records linking patients and doctors
- **medical-records.json**: Comprehensive medical records with diagnoses, prescriptions, and vitals

## Components

### Dashboard
- Displays statistics cards for patients, doctors, appointments, and records
- Shows upcoming appointments and recent medical records

### Patients
- List view with search functionality
- Filter by name, email, phone, or blood group
- Click to view detailed patient information

### Doctors
- Browse doctors by specialization
- Filter by specialization and search by name or department
- View doctor profiles with qualifications and availability

### Appointments
- Track all appointments with status filtering
- View appointment details including patient, doctor, date, and reason
- Filter by status (Scheduled, Completed, Cancelled)

### Medical Records
- Comprehensive medical records with:
  - Diagnosis and symptoms
  - Vital signs (blood pressure, heart rate, temperature, weight)
  - Prescriptions with dosage and duration
  - Doctor's notes

## Services

All services use Angular's HttpClient to fetch data from JSON files:

- `PatientService`: Manages patient data
- `DoctorService`: Manages doctor data with specialization filtering
- `AppointmentService`: Manages appointments with patient/doctor filtering
- `MedicalRecordService`: Manages medical records with patient filtering

## Styling

The project uses SCSS with:
- Modern gradient designs
- Responsive grid layouts
- Smooth transitions and hover effects
- Consistent color scheme
- Mobile-friendly navigation

## Routing

The application uses Angular Router with lazy loading:
- `/dashboard` - Dashboard (default)
- `/patients` - Patient list
- `/patients/:id` - Patient detail
- `/doctors` - Doctor list
- `/doctors/:id` - Doctor detail
- `/appointments` - Appointments list
- `/medical-records` - Medical records list

## Further Help

For more information about Angular, visit:
- [Angular Documentation](https://angular.dev)
- [Angular CLI Overview](https://angular.dev/tools/cli)
