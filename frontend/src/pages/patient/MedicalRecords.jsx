
import React, { useEffect, useMemo, useRef, useState } from "react";

import {
    FileText,
    Search,
    UploadCloud,
    FlaskConical,
    Pill,
    ScanLine,
    CalendarDays,
    Eye,
    X,
    FolderOpen,
    Download,
    ChevronRight,
    Stethoscope,
    Trash2
} from "lucide-react";

import PatientLayout from "../../layout/PatientLayout";
import api from "../../services/api";

// TODAY'S DATE
const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// DATABASE TYPE TO UI CATEGORY
const getCategory = (type) => {
    const categories = {
        lab_report: "Lab Reports",
        prescription: "Prescriptions",
        scan: "Imaging",
        diagnosis: "Diagnosis",
        other: "Other"
    };

    return categories[type] || "Other";
};

// CATEGORY ICON
const getRecordIcon = (type) => {
    const icons = {
        lab_report: FlaskConical,
        prescription: Pill,
        scan: ScanLine,
        diagnosis: Stethoscope,
        other: FileText
    };

    return icons[type] || FileText;
};

// CATEGORY COLOR
const getRecordColor = (type) => {
    const colors = {
        lab_report: "blue",
        prescription: "green",
        scan: "purple",
        diagnosis: "orange",
        other: "orange"
    };

    return colors[type] || "orange";
};

// FORMAT DATE
const formatDate = (date) => {
    if (!date) return "Date not available";

    const dateString = String(date).split("T")[0];
    const [year, month, day] = dateString.split("-");

    if (!year || !month || !day) {
        return "Date not available";
    }

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

// REUSABLE STYLES
const panelStyle =
    "bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-700 rounded-2xl shadow-sm transition-colors duration-300";

const headingStyle =
    "text-[#092b65] dark:text-slate-100";

const mutedStyle =
    "text-gray-500 dark:text-slate-400";

const inputStyle =
    "w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900";


// MAIN COMPONENT
function MedicalRecords() {

    // SEARCH AND FILTER
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("All Records");

    // RECORDS
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // UPLOAD MODAL
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const [uploadForm, setUploadForm] = useState({
        title: "",
        type: "lab_report",
        recordDate: getTodayDate(),
        description: ""
    });

    // VIEW MODAL
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [previewType, setPreviewType] = useState("");
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewError, setPreviewError] = useState("");

    // DELETE STATE
    const [deletingId, setDeletingId] = useState(null);

    const fileInputRef = useRef(null);
    const recordsSectionRef = useRef(null);

    // RELEASE PREVIEW URL WHEN NO LONGER NEEDED
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    // FETCH MEDICAL RECORDS
    const fetchMedicalRecords = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/medical-records");

            if (response.data.success) {
                setRecords(response.data.records || []);
            }

        } catch (error) {
            console.error("Medical Records Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to fetch medical records."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedicalRecords();
    }, []);

    // FORMAT DATABASE RECORDS FOR UI
    const formattedRecords = useMemo(() => {
        return records.map((record) => ({
            id: record.record_id,
            title: record.record_title,
            type: record.record_type,
            category: getCategory(record.record_type),
            date: formatDate(record.record_date),
            description:
                record.description || "No description available.",
            filePath: record.file_path,
            icon: getRecordIcon(record.record_type),
            color: getRecordColor(record.record_type)
        }));
    }, [records]);

    // FILTER OPTIONS
    const filters = [
        "All Records",
        "Lab Reports",
        "Prescriptions",
        "Imaging",
        "Diagnosis",
        "Other"
    ];

    // SEARCH AND FILTER
    const filteredRecords = useMemo(() => {
        return formattedRecords.filter((record) => {

            const matchesFilter =
                activeFilter === "All Records" ||
                record.category === activeFilter;

            const searchText = search.toLowerCase();

            const matchesSearch =
                record.title?.toLowerCase().includes(searchText) ||
                record.category.toLowerCase().includes(searchText) ||
                record.description.toLowerCase().includes(searchText);

            return matchesFilter && matchesSearch;
        });
    }, [formattedRecords, search, activeFilter]);

    // DYNAMIC STATISTICS
    const totalRecords = records.length;

    const labReports = records.filter(
        (record) => record.record_type === "lab_report"
    ).length;

    const prescriptions = records.filter(
        (record) => record.record_type === "prescription"
    ).length;

    const imagingReports = records.filter(
        (record) => record.record_type === "scan"
    ).length;

    // CLOSE RECORD MODAL
    const closeRecordModal = () => {
        setSelectedRecord(null);
        setPreviewUrl("");
        setPreviewType("");
        setPreviewError("");
        setPreviewLoading(false);
    };

    // SUMMARY CARD CLICK
    const handleCardClick = (filter) => {
        setActiveFilter(filter);
        setSearch("");
        closeRecordModal();

        setTimeout(() => {
            recordsSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 100);
    };

    // RESET UPLOAD FORM
    const resetUploadForm = () => {
        setSelectedFile(null);

        setUploadForm({
            title: "",
            type: "lab_report",
            recordDate: getTodayDate(),
            description: ""
        });

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // OPEN UPLOAD MODAL
    const openUploadModal = () => {
        setUploadError("");
        resetUploadForm();
        setShowUploadModal(true);
    };

    // CLOSE UPLOAD MODAL
    const closeUploadModal = () => {
        if (uploading) return;

        setShowUploadModal(false);
        setUploadError("");
        resetUploadForm();
    };

    // FILE SELECTION
    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "application/pdf",
            "image/jpeg",
            "image/png"
        ];

        if (!allowedTypes.includes(file.type)) {
            setUploadError(
                "Only PDF, JPG and PNG files are allowed."
            );

            setSelectedFile(null);
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setUploadError(
                "File size must be less than 5 MB."
            );

            setSelectedFile(null);
            event.target.value = "";
            return;
        }

        setUploadError("");
        setSelectedFile(file);
    };

    // UPLOAD MEDICAL RECORD
    const handleUploadSubmit = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setUploadError("Please select a medical document.");
            return;
        }

        if (!uploadForm.title.trim()) {
            setUploadError("Please enter record title.");
            return;
        }

        if (!uploadForm.recordDate) {
            setUploadError("Please select record date.");
            return;
        }

        try {
            setUploading(true);
            setUploadError("");

            const formData = new FormData();

            formData.append("file", selectedFile);
            formData.append("title", uploadForm.title.trim());
            formData.append("type", uploadForm.type);
            formData.append("recordDate", uploadForm.recordDate);
            formData.append(
                "description",
                uploadForm.description.trim()
            );

            const response = await api.post(
                "/medical-records",
                formData
            );

            if (response.data.success) {
                setShowUploadModal(false);
                resetUploadForm();

                setSelectedRecord(null);
                setActiveFilter("All Records");
                setSearch("");

                await fetchMedicalRecords();
            } else {
                setUploadError(
                    response.data.message ||
                    "Unable to upload medical record."
                );
            }

        } catch (error) {
            console.error("Upload Medical Record Error:", error);

            setUploadError(
                error.response?.data?.message ||
                "Unable to upload medical record. Please try again."
            );

        } finally {
            setUploading(false);
        }
    };

    // VIEW RECORD AND FETCH ACTUAL FILE
    const handleViewRecord = async (record) => {
        setSelectedRecord(record);
        setPreviewUrl("");
        setPreviewType("");
        setPreviewError("");

        if (!record.filePath) {
            setPreviewLoading(false);
            return;
        }

        try {
            setPreviewLoading(true);

            const response = await api.get(
                `/medical-records/${record.id}/view`,
                {
                    responseType: "blob"
                }
            );

            const contentType =
                response.headers?.["content-type"] ||
                response.data.type ||
                "";

            const normalizedType = contentType
                .split(";")[0]
                .trim()
                .toLowerCase();

            const blobUrl = URL.createObjectURL(response.data);

            setPreviewType(normalizedType);
            setPreviewUrl(blobUrl);

        } catch (error) {
            console.error("Document Preview Error:", error);

            setPreviewError(
                error.response?.data?.message ||
                "Unable to open this document."
            );

        } finally {
            setPreviewLoading(false);
        }
    };

    // DELETE MEDICAL RECORD
    const handleDeleteRecord = async (record) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${record.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(record.id);

            await api.delete(
                `/medical-records/${record.id}`
            );

            setRecords((previousRecords) =>
                previousRecords.filter(
                    (item) => item.record_id !== record.id
                )
            );

            if (selectedRecord?.id === record.id) {
                closeRecordModal();
            }

        } catch (error) {
            console.error("Delete Medical Record Error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to delete medical record."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // CARD COLORS
    const cardColors = {
        blue: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400",
        green: "bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400",
        purple: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400",
        orange: "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400"
    };

    return (

        <PatientLayout>

            <div className="space-y-6">

                {/* PAGE HEADING */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                    <div>
                        <h1 className={`text-2xl font-bold ${headingStyle}`}>
                            Medical Records
                        </h1>

                        <p className={`${mutedStyle} mt-1`}>
                            Manage and access all your medical documents.
                        </p>
                    </div>

                    <button
                        onClick={openUploadModal}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium transition"
                    >
                        <UploadCloud size={19} />
                        Upload Record
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        hidden
                        onChange={handleFileChange}
                    />

                </div>

                {/* STATISTICS CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    <StatCard
                        title="Total Records"
                        value={totalRecords}
                        icon={FileText}
                        color="blue"
                        onClick={() => handleCardClick("All Records")}
                        active={activeFilter === "All Records"}
                    />

                    <StatCard
                        title="Lab Reports"
                        value={labReports}
                        icon={FlaskConical}
                        color="green"
                        onClick={() => handleCardClick("Lab Reports")}
                        active={activeFilter === "Lab Reports"}
                    />

                    <StatCard
                        title="Prescriptions"
                        value={prescriptions}
                        icon={Pill}
                        color="purple"
                        onClick={() => handleCardClick("Prescriptions")}
                        active={activeFilter === "Prescriptions"}
                    />

                    <StatCard
                        title="Imaging Reports"
                        value={imagingReports}
                        icon={ScanLine}
                        color="orange"
                        onClick={() => handleCardClick("Imaging")}
                        active={activeFilter === "Imaging"}
                    />

                </div>

                {/* ALL MEDICAL RECORDS */}
                <div
                    ref={recordsSectionRef}
                    className={`${panelStyle} p-5 scroll-mt-6`}
                >

                    {/* HEADING AND SEARCH */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                        <div>
                            <h2 className={`text-lg font-bold ${headingStyle}`}>
                                {activeFilter}
                            </h2>

                            <p className={`text-sm ${mutedStyle} mt-1`}>
                                Showing {filteredRecords.length} of {totalRecords} records
                            </p>
                        </div>

                        <div className="relative w-full lg:w-80">

                            <Search
                                size={19}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search medical records..."
                                className={`${inputStyle} pl-11`}
                            />

                        </div>

                    </div>

                    {/* FILTER BUTTONS */}
                    <div className="flex flex-wrap gap-2 mt-6">

                        {filters.map((filter) => (

                            <button
                                key={filter}
                                onClick={() => {
                                    setActiveFilter(filter);
                                    closeRecordModal();
                                }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeFilter === filter
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400"
                                    }`}
                            >
                                {filter}
                            </button>

                        ))}

                    </div>

                    {/* RECORD LIST */}
                    <div className="mt-5 space-y-3">

                        {loading ? (

                            <div className="text-center py-12">

                                <div className="h-9 w-9 border-4 border-blue-100 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto" />

                                <p className={`text-sm ${mutedStyle} mt-3`}>
                                    Loading medical records...
                                </p>

                            </div>

                        ) : error ? (

                            <div className="text-center py-12">

                                <p className="text-red-500 font-medium">
                                    {error}
                                </p>

                                <button
                                    onClick={fetchMedicalRecords}
                                    className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg"
                                >
                                    Try Again
                                </button>

                            </div>

                        ) : filteredRecords.length > 0 ? (

                            filteredRecords.map((record) => {

                                const Icon = record.icon;

                                return (

                                    <div
                                        key={record.id}
                                        className="border border-gray-100 dark:border-slate-700 rounded-xl p-4 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-sm transition"
                                    >

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                                            {/* RECORD INFO */}
                                            <div className="flex items-center gap-4 min-w-0">

                                                <div
                                                    className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ${cardColors[record.color]}`}
                                                >
                                                    <Icon size={23} />
                                                </div>

                                                <div className="min-w-0">

                                                    <h3 className={`font-semibold ${headingStyle} wrap-break-word`}>
                                                        {record.title}
                                                    </h3>

                                                    <p className={`text-sm ${mutedStyle} mt-1`}>
                                                        {record.category}
                                                    </p>

                                                </div>

                                            </div>

                                            {/* DATE + ACTIONS */}
                                            <div className="flex flex-wrap items-center gap-4 sm:gap-5">

                                                <div className={`text-sm ${mutedStyle} flex items-center gap-2`}>
                                                    <CalendarDays size={16} />
                                                    {record.date}
                                                </div>

                                                <button
                                                    onClick={() => handleViewRecord(record)}
                                                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm"
                                                >
                                                    <Eye size={17} />
                                                    View
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteRecord(record)}
                                                    disabled={deletingId === record.id}
                                                    className="flex items-center gap-2 text-red-500 hover:text-red-700 font-medium text-sm disabled:opacity-50"
                                                >
                                                    {deletingId === record.id ? (
                                                        <span className="h-4 w-4 border-2 border-red-200 border-t-red-600 rounded-full animate-spin" />
                                                    ) : (
                                                        <Trash2 size={17} />
                                                    )}

                                                    {deletingId === record.id
                                                        ? "Deleting..."
                                                        : "Delete"}
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                );
                            })

                        ) : (

                            <div className="text-center py-12">

                                <FolderOpen
                                    size={42}
                                    className="mx-auto text-gray-300 dark:text-slate-600"
                                />

                                <h3 className={`font-semibold ${headingStyle} mt-3`}>
                                    No records found
                                </h3>

                                <p className={`text-sm ${mutedStyle} mt-1`}>
                                    {search
                                        ? "Try another search or category."
                                        : "Your medical records will appear here."}
                                </p>

                            </div>

                        )}

                    </div>

                </div>

            </div>


            {/* UPLOAD MEDICAL RECORD MODAL */}
            {showUploadModal && (

                <div
                    className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    onClick={closeUploadModal}
                >

                    <div
                        className="bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 w-full max-w-xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <form onSubmit={handleUploadSubmit}>

                            {/* HEADER */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-700">

                                <div>
                                    <h2 className={`text-xl font-bold ${headingStyle}`}>
                                        Upload Medical Record
                                    </h2>

                                    <p className={`text-sm ${mutedStyle} mt-1`}>
                                        Upload your medical document and add details.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeUploadModal}
                                    disabled={uploading}
                                    className="text-gray-500 dark:text-slate-400 hover:text-red-500 disabled:opacity-50"
                                >
                                    <X size={23} />
                                </button>

                            </div>

                            <div className="p-6 space-y-5">

                                {/* FILE UPLOAD */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                                        Select Medical Document *
                                    </label>

                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="border-2 border-dashed border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 rounded-xl p-7 text-center cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-950/70 transition"
                                    >

                                        <UploadCloud
                                            size={38}
                                            className="mx-auto text-blue-600 dark:text-blue-400"
                                        />

                                        <p className="font-semibold text-blue-700 dark:text-blue-400 mt-3 break-all">
                                            {selectedFile
                                                ? selectedFile.name
                                                : "Click to choose your file"}
                                        </p>

                                        <p className={`text-xs ${mutedStyle} mt-2`}>
                                            PDF, JPG, PNG · Maximum 5 MB
                                        </p>

                                    </div>

                                    {selectedFile && (

                                        <div className="flex items-center justify-between mt-3 bg-gray-50 dark:bg-slate-800 p-3 rounded-lg">

                                            <div className="min-w-0">

                                                <p className="text-sm text-gray-700 dark:text-slate-200 break-all">
                                                    {selectedFile.name}
                                                </p>

                                                <p className={`text-xs ${mutedStyle} mt-1`}>
                                                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                                                </p>

                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedFile(null);

                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = "";
                                                    }
                                                }}
                                                className="text-red-500 ml-3"
                                            >
                                                <X size={18} />
                                            </button>

                                        </div>

                                    )}

                                </div>

                                {/* TITLE */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                                        Record Title *
                                    </label>

                                    <input
                                        type="text"
                                        required
                                        maxLength={150}
                                        value={uploadForm.title}
                                        onChange={(e) =>
                                            setUploadForm((prev) => ({
                                                ...prev,
                                                title: e.target.value
                                            }))
                                        }
                                        placeholder="e.g. Complete Blood Count"
                                        className={inputStyle}
                                    />

                                </div>

                                {/* CATEGORY */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                                        Record Category *
                                    </label>

                                    <select
                                        required
                                        value={uploadForm.type}
                                        onChange={(e) =>
                                            setUploadForm((prev) => ({
                                                ...prev,
                                                type: e.target.value
                                            }))
                                        }
                                        className={`${inputStyle} dark:scheme-dark`}
                                    >
                                        <option value="lab_report">Lab Reports</option>
                                        <option value="prescription">Prescriptions</option>
                                        <option value="scan">Imaging</option>
                                        <option value="diagnosis">Diagnosis</option>
                                        <option value="other">Other</option>
                                    </select>

                                </div>

                                {/* RECORD DATE */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                                        Record Date *
                                    </label>

                                    <input
                                        type="date"
                                        required
                                        max={getTodayDate()}
                                        value={uploadForm.recordDate}
                                        onChange={(e) =>
                                            setUploadForm((prev) => ({
                                                ...prev,
                                                recordDate: e.target.value
                                            }))
                                        }
                                        className={`${inputStyle} dark:scheme-dark`}
                                    />

                                </div>

                                {/* DESCRIPTION */}
                                <div>

                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                                        Description
                                    </label>

                                    <textarea
                                        rows="3"
                                        maxLength={1000}
                                        value={uploadForm.description}
                                        onChange={(e) =>
                                            setUploadForm((prev) => ({
                                                ...prev,
                                                description: e.target.value
                                            }))
                                        }
                                        placeholder="Enter details about this medical record..."
                                        className={`${inputStyle} resize-none`}
                                    />

                                </div>

                                {/* ERROR */}
                                {uploadError && (

                                    <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm rounded-lg p-3">
                                        {uploadError}
                                    </div>

                                )}

                            </div>

                            {/* FOOTER */}
                            <div className="flex justify-end gap-3 p-6 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-950 rounded-b-2xl">

                                <button
                                    type="button"
                                    onClick={closeUploadModal}
                                    disabled={uploading}
                                    className="px-5 py-3 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium disabled:opacity-60 min-w-36"
                                >

                                    {uploading ? (
                                        <>
                                            <div className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <UploadCloud size={18} />
                                            Save Record
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {/* RECORD DETAILS + DOCUMENT VIEW MODAL */}
            {selectedRecord && (

                <div
                    className="fixed inset-0 z-110 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={closeRecordModal}
                >

                    <div
                        className="bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-100 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-700">

                            <div>
                                <h2 className={`text-xl font-bold ${headingStyle}`}>
                                    Record Details
                                </h2>

                                <p className={`text-sm ${mutedStyle} mt-1`}>
                                    Medical document information
                                </p>
                            </div>

                            <button
                                onClick={closeRecordModal}
                                className="text-gray-500 dark:text-slate-400 hover:text-red-500"
                            >
                                <X size={24} />
                            </button>

                        </div>

                        <div className="p-6 space-y-5">

                            {/* RECORD TITLE */}
                            <div className="bg-blue-50 dark:bg-blue-950/40 rounded-xl p-4 flex items-center gap-3">

                                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl text-blue-600 dark:text-blue-400">
                                    <FileText size={25} />
                                </div>

                                <div>
                                    <h3 className={`font-semibold ${headingStyle}`}>
                                        {selectedRecord.title}
                                    </h3>

                                    <p className={`text-sm ${mutedStyle}`}>
                                        {selectedRecord.category}
                                    </p>
                                </div>

                            </div>

                            {/* RECORD INFORMATION */}
                            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm ${headingStyle}`}>

                                <div>
                                    <p className={`${mutedStyle} mb-1`}>
                                        Record Date
                                    </p>

                                    <p className="font-semibold">
                                        {selectedRecord.date}
                                    </p>
                                </div>

                                <div>
                                    <p className={`${mutedStyle} mb-1`}>
                                        Category
                                    </p>

                                    <p className="font-semibold">
                                        {selectedRecord.category}
                                    </p>
                                </div>

                                <div>
                                    <p className={`${mutedStyle} mb-1`}>
                                        Record ID
                                    </p>

                                    <p className="font-semibold">
                                        HR-{String(selectedRecord.id).padStart(4, "0")}
                                    </p>
                                </div>

                            </div>

                            {/* DESCRIPTION */}
                            <div>

                                <p className={`${mutedStyle} text-sm mb-2`}>
                                    Description
                                </p>

                                <p className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-sm text-[#092b65] dark:text-slate-200">
                                    {selectedRecord.description}
                                </p>

                            </div>

                            {/* ACTUAL UPLOADED DOCUMENT */}
                            <div>

                                <div className="flex items-center justify-between mb-3">

                                    <h3 className={`font-semibold ${headingStyle}`}>
                                        Uploaded Document
                                    </h3>

                                    {previewUrl && (

                                        <a
                                            href={previewUrl}
                                            download={
                                                selectedRecord.filePath
                                                    ?.split(/[\\/]/)
                                                    .pop() || selectedRecord.title
                                            }
                                            className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                        >
                                            <Download size={17} />
                                            Download
                                        </a>

                                    )}

                                </div>

                                <div className="border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-800 min-h-62.5 flex items-center justify-center">

                                    {previewLoading ? (

                                        <div className="text-center py-12">

                                            <div className="h-9 w-9 border-4 border-blue-100 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto" />

                                            <p className={`text-sm ${mutedStyle} mt-3`}>
                                                Loading document...
                                            </p>

                                        </div>

                                    ) : previewError ? (

                                        <div className="text-center py-12 px-4">
                                            <FileText
                                                size={40}
                                                className="mx-auto text-red-300"
                                            />

                                            <p className="text-sm text-red-500 mt-3">
                                                {previewError}
                                            </p>
                                        </div>

                                    ) : !selectedRecord.filePath ? (

                                        <div className="text-center py-12">
                                            <FolderOpen
                                                size={40}
                                                className="mx-auto text-gray-300 dark:text-slate-600"
                                            />

                                            <p className={`${mutedStyle} mt-3`}>
                                                No document was uploaded for this record.
                                            </p>
                                        </div>

                                    ) : !previewUrl ? (

                                        <div className="text-center py-12">
                                            <p className={mutedStyle}>
                                                Unable to preview document.
                                            </p>
                                        </div>

                                    ) : previewType === "application/pdf" ? (

                                        <iframe
                                            src={previewUrl}
                                            title="Medical Record PDF"
                                            className="w-full h-125"
                                        />

                                    ) : previewType.startsWith("image/") ? (

                                        <img
                                            src={previewUrl}
                                            alt={selectedRecord.title}
                                            className="max-h-125 w-full object-contain p-3"
                                        />

                                    ) : (

                                        <div className="text-center py-12 px-4">
                                            <FileText
                                                size={40}
                                                className="mx-auto text-gray-300 dark:text-slate-600"
                                            />

                                            <p className={`${mutedStyle} mt-3`}>
                                                Preview is not supported for this file type.
                                            </p>

                                            <p className={`text-xs ${mutedStyle} mt-1`}>
                                                You can try downloading the document.
                                            </p>
                                        </div>

                                    )}

                                </div>

                            </div>

                            {/* MODAL FOOTER */}
                            <div className="flex justify-between items-center pt-3">

                                <button
                                    onClick={() => handleDeleteRecord(selectedRecord)}
                                    disabled={deletingId === selectedRecord.id}
                                    className="flex items-center gap-2 px-4 py-3 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                                >
                                    <Trash2 size={17} />

                                    {deletingId === selectedRecord.id
                                        ? "Deleting..."
                                        : "Delete Record"}
                                </button>

                                <button
                                    onClick={closeRecordModal}
                                    className="px-5 py-3 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </PatientLayout>
    );
}


// REUSABLE STATISTICS CARD
function StatCard({
    title,
    value,
    icon: Icon,
    color,
    onClick,
    active
}) {

    const styles = {
        blue: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900",
        green: "bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400 border-green-100 dark:border-green-900",
        purple: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900",
        orange: "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-900"
    };

    return (

        <button
            onClick={onClick}
            className={`w-full text-left border rounded-2xl p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer ${styles[color]
                } ${active
                    ? "ring-2 ring-blue-400 ring-offset-2 dark:ring-offset-slate-950"
                    : ""
                }`}
        >

            <div className="flex items-center justify-between">

                <div>
                    <p className="text-sm opacity-80">
                        {title}
                    </p>

                    <h2 className="text-3xl font-bold mt-2">
                        {value}
                    </h2>
                </div>

                <div className="bg-white/80 dark:bg-slate-800 p-3 rounded-xl">
                    <Icon size={25} />
                </div>

            </div>

            <div className="flex items-center justify-between mt-4">

                <p className="text-xs font-semibold">
                    View Records
                </p>

                <ChevronRight size={17} />

            </div>

        </button>

    );
}

export default MedicalRecords;
