
import { getPendingRequests, updateRequestStatus } from "../../models/doctor/docPatientRequestmodel.js";
// GET: Fetch pending requests
export const fetchPatientRequests = async (req, res) => {
    try {
        const requests = await getPendingRequests(req.user.userId);

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Fetch Patient Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch patient requests"
        });
    }
};

// PATCH: Accept patient request
export const acceptPatientRequest = async (req, res) => {
    try {
        const { connectionId } = req.params;

        const affectedRows = await updateRequestStatus(
            req.user.userId,
            connectionId,
            "accepted"
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Request not found or already processed"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient request accepted successfully"
        });

    } catch (error) {
        console.error("Accept Patient Request Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to accept patient request"
        });
    }
};

// PATCH: Reject patient request
export const rejectPatientRequest = async (req, res) => {
    try {
        const { connectionId } = req.params;

        const affectedRows = await updateRequestStatus(
            req.user.userId,
            connectionId,
            "rejected"
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Request not found or already processed"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient request rejected successfully"
        });

    } catch (error) {
        console.error("Reject Patient Request Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to reject patient request"
        });
    }
};
