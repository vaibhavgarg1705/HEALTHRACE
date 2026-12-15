
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Upload folder
const uploadDir = path.join(
    process.cwd(),
    "uploads",
    "medical-records"
);

// Create folder if it does not exist
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// File storage configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName = `${randomUUID()}${extension}`;

        cb(null, uniqueName);
    }

});

// Allowed file types
const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, JPG and PNG files are allowed!"));
    }

};

// Multer upload configuration
const upload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }

});

export default upload;
