
import { getDoctorIdByUserId } from "../../models/doctor/doctorModel.js";

import {
    getConnectedPatients,
    getPatientMedicalRecords
} from "../../models/doctor/docmedicalrecordmodel.js";

export const fetchMedicalRecordPatients = async (req, res) => {
    try {
        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const patients = await getConnectedPatients(doctor.doctor_id);

        return res.status(200).json({
            success: true,
            patients
        });

    } catch (error) {
        console.error("Fetch Medical Record Patients:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch patients"
        });
    }
};

export const fetchPatientMedicalRecords = async (req, res) => {
    try {
        const { patientId } = req.params;

        if (!Number.isInteger(Number(patientId)) || Number(patientId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID"
            });
        }

        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const records = await getPatientMedicalRecords(
            doctor.doctor_id,
            Number(patientId)
        );

        return res.status(200).json({
            success: true,
            records
        });

    } catch (error) {
        console.error("Fetch Patient Medical Records:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch medical records"
        });
    }
};
