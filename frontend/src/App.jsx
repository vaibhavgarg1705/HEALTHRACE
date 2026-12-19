import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import Login from "./pages/public/Login";

import PatientDashboard from "./pages/patient/PatientDashboard";


import MedicalRecords from "./pages/patient/MedicalRecords";
import MyDoctors from "./pages/patient/MyDoctors";
import Appointments from "./pages/patient/Appointments";
import Reminders from "./pages/patient/Reminder";
import PatientProfile from "./pages/patient/PatientProfile";
import PatientSettings from "./pages/patient/settings";

import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import MyPatients from "./pages/doctor/MyPatient";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import DocMedicalRecords from "./pages/doctor/DocMedicalRecord";
import Prescriptions from "./pages/doctor/Prescriptions";
import MySchedule from "./pages/doctor/MySchedule";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorSettings from "./pages/doctor/DoctorSettings";

import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* PATIENT PROTECTED ROUTES */}
        <Route element={<ProtectedRoute allowedRole="patient" />}>
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
          <Route path="/patient/medical-records" element={<MedicalRecords />} />
          <Route path="/patient/mydoctors" element={<MyDoctors />} />
          <Route path="/patient/appointments" element={<Appointments />} />
          <Route path="/patient/reminders" element={<Reminders />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/settings" element={<PatientSettings />} />
        </Route>

        {/* DOCTOR PROTECTED ROUTE */}
        <Route element={<ProtectedRoute allowedRole="doctor" />}>
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/patients" element={<MyPatients />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/medical-records" element={<DocMedicalRecords />} />
          <Route path="/doctor/prescriptions" element={<Prescriptions />} />
          <Route path="/doctor/schedule" element={<MySchedule />} />
          <Route path="/doctor/profile" element={<DoctorProfile />} />
          <Route path="/doctor/settings" element={<DoctorSettings />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;