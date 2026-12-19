import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import db from "./config/db.js";
import authRoutes from "./routes/authRoute.js"
import patientRoutes from "./routes/patient/patientRoutes.js";
import notificationRoutes from "./routes/patient/notificationRoutes.js";
import medicineLogRoutes from "./routes/patient/medicineLogRoutes.js";
import medicalRecordRoutes from "./routes/patient/medicalRecordRoutes.js";
import doctorRoutes from "./routes/patient/doctorRoutes.js";
import appointmentRoutes from "./routes/patient/appointmentRoutes.js";
import reminderRoutes from "./routes/patient/reminderRoutes.js";
import settingRoutes from "./routes/patient/settingRoutes.js";


import doctorNotificationRoutes from "./routes/doctor/doctorNotificationRoutes.js";
import doctorPanelRoutes from "./routes/doctor/doctorRoutes.js";
import myPatientRoutes from "./routes/doctor/mypatientRoutes.js";
import doctorappointmentRoutes from "./routes/doctor/doctorAppointmentRoutes.js";
import docMedicalRecordRoutes from "./routes/doctor/docmedicalrecordroutes.js";
import prescriptionRoutes from "./routes/doctor/prescriptionRoutes.js";
import doctorScheduleRoutes from "./routes/doctor/doctorScheduleRoutes.js";
import doctorProfileRoutes from "./routes/doctor/doctorProfileRoutes.js";
import doctorSettingsRoutes from "./routes/doctor/doctorSettingsRoutes.js";

dotenv.config();
const app = express()

app.use(cors())
app.use(express.json())
app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/medicine-logs", medicineLogRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/patient", settingRoutes);

app.use("/api/doctor-panel/settings", doctorSettingsRoutes);
app.use("/api/doctor-panel/profile", doctorProfileRoutes);
app.use("/api/doctor-panel/appointments", doctorappointmentRoutes);
app.use("/api/doctor-panel", doctorPanelRoutes);
app.use("/api/doctor-panel/my-patients", myPatientRoutes);
app.use("/api/doctor-panel/medical-records", docMedicalRecordRoutes);
app.use("/api/doctor-panel/prescriptions", prescriptionRoutes);
app.use("/api/doctor-panel/schedule", doctorScheduleRoutes);
app.use("/api/doctor-panel/notifications",doctorNotificationRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to HealthRace Backend!"
    });
})

const port = process.env.PORT || 5000

app.listen(port, () => {
    console.log(`port is running at ${port} `)
})