
import { getDoctorIdByUserId } from "../../models/doctor/doctorModel.js";

import {
    getConnectedPatients,
    getDoctorPrescriptions,
    getPrescriptionDetails,
    createPrescription
} from "../../models/doctor/prescriptionModel.js";

export const fetchPrescriptionPatients = async (req, res) => {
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
        console.error("Fetch Prescription Patients:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch patients"
        });
    }
};

export const fetchPrescriptions = async (req, res) => {
    try {
        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const prescriptions = await getDoctorPrescriptions(
            doctor.doctor_id
        );

        return res.status(200).json({
            success: true,
            prescriptions
        });

    } catch (error) {
        console.error("Fetch Prescriptions:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch prescriptions"
        });
    }
};

export const fetchPrescriptionDetails = async (req, res) => {
    try {
        const prescriptionId = Number(req.params.prescriptionId);

        if (!Number.isInteger(prescriptionId) || prescriptionId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid prescription ID"
            });
        }

        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const prescription = await getPrescriptionDetails(
            prescriptionId,
            doctor.doctor_id
        );

        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: "Prescription not found"
            });
        }

        return res.status(200).json({
            success: true,
            prescription
        });

    } catch (error) {
        console.error("Fetch Prescription Details:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch prescription details"
        });
    }
};

export const addPrescription = async (req, res) => {
    try {
        const {
            patient_id,
            diagnosis,
            symptoms,
            notes,
            prescription_date,
            follow_up_date,
            medicines
        } = req.body;

        if (
            !patient_id ||
            !diagnosis?.trim() ||
            !prescription_date ||
            !Array.isArray(medicines) ||
            medicines.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Patient, diagnosis, date and at least one medicine are required."
            });
        }

        const validMedicines = medicines.filter(
            (medicine) => medicine.medicine_name?.trim()
        );

        if (validMedicines.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Enter at least one valid medicine name."
            });
        }

        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        const prescriptionId = await createPrescription(
            doctor.doctor_id,
            {
                patient_id: Number(patient_id),
                diagnosis: diagnosis.trim(),
                symptoms,
                notes,
                prescription_date,
                follow_up_date: follow_up_date || null,
                medicines: validMedicines
            }
        );

        return res.status(201).json({
            success: true,
            message: "Prescription created successfully",
            prescriptionId
        });

    } catch (error) {
        console.error("Create Prescription:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to create prescription"
        });
    }
};
