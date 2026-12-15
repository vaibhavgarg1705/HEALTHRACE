# 🏥 HealthRace – Your Complete Healthcare Companion

**HealthRace** is a healthcare management web application designed to make patient health records more accessible, organized, and manageable.

It provides a centralized platform where patients can maintain their medical history, manage appointments, track medicines, and connect with doctors.

The goal is to make healthcare information easier to access and share, especially when patients switch between healthcare providers.

---

## 🚀 Key Features

### 👤 Patient Module
- Patient registration and login.
- Personalized patient dashboard.
- Unique Health ID for patient identification.
- Manage personal and medical information.
- Upload and manage medical records.
- Book and manage doctor appointments.
- Connect with verified doctors.
- Search and discover doctors.
- Medicine reminders and medication tracking.
- Notifications and profile settings.

### 👨‍⚕️ Doctor Module
- Doctor registration and login.
- Doctor dashboard.
- Manage patient connections.
- View assisted patients.
- Access connected patients' medical information.
- Manage appointment requests.
- Update appointment status.

### 🔐 Authentication & Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization for patients and doctors.
- Protected API routes.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Frontend build tool |
| Tailwind CSS | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| MySQL | Database |
| Axios | API communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Lucide React | Icons |

---

## 📁 Project Structure

```text
HEALTHRACE/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layout/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── readme.md
└── .gitignore
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vaibhavgarg1705/HEALTHRACE.git
cd HEALTHRACE
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=healthrace
JWT_SECRET=your_jwt_secret
```

Configure your MySQL database and tables before starting the backend.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

Backend API:

```text
http://localhost:5000
```

---

## 🗄️ Database

HealthRace uses MySQL to store application data.

Major database entities include:

- Users
- Patients
- Doctors
- Doctor-Patient Connections
- Appointments
- Medical Records
- Medicine Reminders
- Medicine Logs
- Notifications
- Patient Settings

---

## 🔮 Future Enhancements

- Nearby doctor discovery using location.
- Email OTP-based password recovery.
- Improved medical document storage and sharing.
- Enhanced doctor-patient communication.
- More advanced healthcare analytics.
- Improved accessibility and responsive UI.

---

## 🎯 Project Objective

HealthRace aims to reduce the fragmentation of patient medical information by providing a centralized healthcare platform.

With a unique Health ID, patients can maintain their health history and make relevant medical information accessible to their connected healthcare providers.

---

## 👨‍💻 Developer

**Vaibhav Garg**

- GitHub: [@vaibhavgarg1705](https://github.com/vaibhavgarg1705)

---

⭐ If you find this project interesting, consider giving it a star!

**HealthRace – Making Healthcare History Accessible.**