
import express from "express";

import { getMyPatients } from "../../controllers/doctor/mypatientcontroller.js";

import {
    verifyToken,
    authorizeRole
} from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, authorizeRole("doctor"));

router.get("/", getMyPatients);

export default router;
