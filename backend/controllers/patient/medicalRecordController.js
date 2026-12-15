
import path from "path";
import fs from "fs/promises";

import {
    getMedicalRecords,
    createMedicalRecord,
    getMedicalRecordById,
    deleteMedicalRecord
} from "../../models/patient/medicalRecordModel.js";


// GET ALL PATIENT MEDICAL RECORDS
export const fetchMedicalRecords = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access medical records"
            });
        }

        const records = await getMedicalRecords(req.user.userId);

        return res.status(200).json({
            success: true,
            message: "Medical records fetched successfully",
            totalRecords: records.length,
            records
        });

    } catch (error) {
        console.error("Fetch Medical Records Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// UPLOAD MEDICAL RECORD
export const uploadMedicalRecord = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can upload medical records"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file"
            });
        }

        const { title, type, description, recordDate } = req.body;

        const allowedTypes = [
            "lab_report",
            "prescription",
            "scan",
            "diagnosis",
            "other"
        ];

        if (!title?.trim() || !type || !recordDate) {
            return res.status(400).json({
                success: false,
                message: "Title, type and date are required"
            });
        }

        if (!allowedTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record type"
            });
        }

        const recordId = await createMedicalRecord(
            req.user.userId,
            {
                title: title.trim(),
                type,
                description: description || "",
                filePath: `uploads/medical-records/${req.file.filename}`,
                recordDate
            }
        );

        return res.status(201).json({
            success: true,
            message: "Medical record uploaded successfully",
            recordId
        });

    } catch (error) {
        console.error("Upload Medical Record Error:", error);

        // Remove uploaded file if database insertion fails
        if (req.file) {
            await fs.unlink(req.file.path).catch(() => { });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to upload medical record"
        });
    }
};


// VIEW / OPEN MEDICAL RECORD
export const viewMedicalRecord = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can view medical records"
            });
        }

        const record = await getMedicalRecordById(
            req.user.userId,
            req.params.id
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        if (!record.file_path) {
            return res.status(404).json({
                success: false,
                message: "No document is attached to this record"
            });
        }

        // Only allow files from our medical-records upload folder
        const fileName = path.basename(record.file_path);
        const uploadDirectory = path.resolve(
            process.cwd(),
            "uploads",
            "medical-records"
        );

        const filePath = path.join(uploadDirectory, fileName);

        await fs.access(filePath);

        return res.sendFile(
            filePath,
            {
                headers: {
                    "Content-Disposition": "inline"
                }
            },
            (error) => {
                if (error) {
                    console.error("View Medical Record Error:", error);

                    if (!res.headersSent) {
                        res.status(500).json({
                            success: false,
                            message: "Unable to open document"
                        });
                    }
                }
            }
        );

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                success: false,
                message: "Document file not found on server"
            });
        }

        console.error("View Medical Record Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to open medical document"
        });
    }
};


// DELETE MEDICAL RECORD
export const removeMedicalRecord = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can delete medical records"
            });
        }

        const record = await getMedicalRecordById(
            req.user.userId,
            req.params.id
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        // Delete database record after verifying ownership
        const deleted = await deleteMedicalRecord(
            req.user.userId,
            req.params.id
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Medical record could not be deleted"
            });
        }

        // Delete physical file from server
        if (record.file_path) {
            const fileName = path.basename(record.file_path);

            const filePath = path.join(
                process.cwd(),
                "uploads",
                "medical-records",
                fileName
            );

            try {
                await fs.unlink(filePath);
            } catch (fileError) {
                if (fileError.code !== "ENOENT") {
                    console.error("File deletion error:", fileError);
                }
            }
        }

        return res.status(200).json({
            success: true,
            message: "Medical record deleted successfully"
        });

    } catch (error) {
        console.error("Delete Medical Record Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete medical record"
        });
    }
};
