
import React, { useRef, useState } from "react";
import { X, UploadCloud, FileText } from "lucide-react";

const initialForm = {
    title: "",
    type: "lab_report",
    recordDate: new Date().toISOString().split("T")[0],
    description: "",
};

const UploadRecord = ({ onClose, onUpload, uploading = false }) => {
    const fileInputRef = useRef(null);

    const [form, setForm] = useState(initialForm);
    const [file, setFile] = useState(null);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files?.[0];

        if (!selectedFile) return;

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png",
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Only PDF, JPG and PNG files are allowed.");
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("File size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setError("");
        setFile(selectedFile);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.title.trim()) {
            setError("Please enter record title.");
            return;
        }

        if (!file) {
            setError("Please select a file.");
            return;
        }

        try {
            await onUpload({
                ...form,
                title: form.title.trim(),
                file,
            });
        } catch (err) {
            setError(err.message || "Upload failed. Please try again.");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b p-5">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            Upload Medical Record
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Add your medical document securely.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={uploading}
                        className="rounded-lg p-2 hover:bg-gray-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4 p-5">

                    {/* Record Title */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Record Title *
                        </label>

                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="e.g. Blood Test Report"
                            maxLength={150}
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Record Type */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Record Type *
                        </label>

                        <select
                            name="type"
                            value={form.type}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        >
                            <option value="prescription">Prescription</option>
                            <option value="lab_report">Lab Report</option>
                            <option value="scan">Scan / X-Ray</option>
                            <option value="diagnosis">Diagnosis</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    {/* Record Date */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Record Date *
                        </label>

                        <input
                            type="date"
                            name="recordDate"
                            value={form.recordDate}
                            onChange={handleChange}
                            max={new Date().toISOString().split("T")[0]}
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Description
                        </label>

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Add some details..."
                            rows={3}
                            className="w-full resize-none rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* File Upload */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Upload Document *
                        </label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-blue-300 bg-blue-50 p-5 hover:bg-blue-100"
                        >
                            {file ? (
                                <>
                                    <FileText size={30} className="text-blue-600" />
                                    <span className="mt-2 text-sm font-medium text-gray-700">
                                        {file.name}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                                    </span>
                                </>
                            ) : (
                                <>
                                    <UploadCloud size={30} className="text-blue-600" />
                                    <span className="mt-2 text-sm font-medium text-gray-700">
                                        Click to select a file
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        PDF, JPG or PNG · Maximum 5 MB
                                    </span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 border-t pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={uploading}
                            className="rounded-lg border px-5 py-2.5 text-gray-600 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={uploading}
                            className="rounded-lg bg-blue-700 px-5 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                        >
                            {uploading ? "Uploading..." : "Save Record"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default UploadRecord;
