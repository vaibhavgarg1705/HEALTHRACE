
import {
    getMedicineLogs,
    updateMedicineStatus,
    getMedicineAdherence
} from "../../models/patient/medicineLogModel.js";

// GET MEDICINE LOGS
export const fetchMedicineLogs = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;
        const logs = await getMedicineLogs(userId);

        return res.status(200).json({
            success: true,
            message: "Medicine logs fetched successfully",
            logs
        });

    } catch (error) {
        console.error("Fetch Medicine Logs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// UPDATE MEDICINE STATUS
export const markMedicineStatus = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can update medicine status"
            });
        }

        const { logId } = req.params;
        const { status } = req.body;

        if (!["taken", "skipped"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be taken or skipped"
            });
        }

        const userId = req.user.userId;

        const updated = await updateMedicineStatus(
            logId,
            userId,
            status
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Medicine log not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Medicine status updated successfully"
        });

    } catch (error) {
        console.error("Update Medicine Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


// GET MEDICINE ADHERENCE
export const fetchMedicineAdherence = async (req, res) => {
    try {
        if (req.user.role !== "patient") {
            return res.status(403).json({
                success: false,
                message: "Only patients can access this resource"
            });
        }

        const userId = req.user.userId;

        const adherence = await getMedicineAdherence(userId);

        return res.status(200).json({
            success: true,
            message: "Medicine adherence fetched successfully",
            data: adherence
        });

    } catch (error) {
        console.error("Medicine Adherence Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
