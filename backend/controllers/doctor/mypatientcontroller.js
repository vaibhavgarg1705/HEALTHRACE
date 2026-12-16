
import { getDoctorIdByUserId } from "../../models/doctor/doctorModel.js";
import { getMyPatients as fetchMyPatients } from "../../models/doctor/mypatientmodel.js";

export const getMyPatients = async (req, res) => {
    try {
        const doctor = await getDoctorIdByUserId(req.user.userId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        const patients = await fetchMyPatients(doctor.doctor_id);

        return res.status(200).json({
            success: true,
            count: patients.length,
            patients
        });

    } catch (error) {
        console.error("My Patients Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch patients"
        });
    }
};
