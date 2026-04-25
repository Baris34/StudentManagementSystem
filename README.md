# 🎓 AI-Powered Student Management & Analytics System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![Gemini AI](https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=google&logoColor=white)

A modern, SaaS-style platform for managing students, exams, and performance metrics, enriched with AI-driven insights using Google's Gemini API. 

This project is a complete full-stack portfolio application featuring role-based access control, dark/light mode toggling, and interactive data visualization.

---

## ✨ Key Features

- **🔐 Role-Based Access Control (RBAC)**
  - `Admin`: Full system control (manage users, students, exams).
  - `Teacher`: Manage their assigned classes, input grades, view class-wide analytics.
  - `Student`: Dedicated personal dashboard to view individual performance trends and AI study recommendations.

- **🤖 AI Analytics & Insights**
  - Integrated with the **Google Gemini API** to generate smart, personalized feedback based on student exam scores.
  - Built-in **Smart Fallback mechanism**: If no API key is provided, the system seamlessly falls back to a mock AI service, ensuring the app never breaks.

- **🌓 Premium UI / UX**
  - Fully responsive, modern SaaS dashboard design.
  - **Dark / Light mode** toggle with `localStorage` persistence and system preference detection.
  - Glassmorphism effects, smooth transitions, and Lucide icons.

- **📊 Interactive Performance Dashboards**
  - Real-time charts and data visualization using **Recharts**.
  - Track class averages, individual progress, and historical exam data.

---

## 🛠️ Technology Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS (Utility-first styling, Dark Mode)
- React Router DOM (Role-based routing)
- Recharts (Data Visualization)
- Axios & Context API

**Backend**
- Node.js + Express.js
- SQLite3 (`better-sqlite3` - PostgreSQL ready structure)
- JSON Web Tokens (JWT) for secure authentication
- Google Generative AI SDK (`@google/generative-ai`)

---

## 🚀 Quick Start Guide

### 1. Clone the repository
```bash
git clone https://github.com/Baris34/StudentManagementSystem.git
cd StudentManagementSystem
```

### 2. Install Dependencies
Install both backend and frontend dependencies:
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=3000
JWT_SECRET=your_super_secret_jwt_key
# Optional: Add your Gemini API key for real AI insights
# GEMINI_API_KEY=your_gemini_api_key
# GEMINI_MODEL=gemini-1.5-pro
```

### 4. Seed the Database
Run the seed script to create tables and populate the database with mock users, students, exams, and scores:
```bash
npm run seed
```

### 5. Start the Application
You can run both the frontend and backend concurrently from the root directory:
```bash
npm run dev
```
- **Backend API:** `http://localhost:3000`
- **Frontend App:** `http://localhost:5173`

---

## 🔑 Demo Accounts (Seeded)

Use these credentials to test the different roles in the system:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@school.local` | `Admin123!` |
| **Teacher** | `teacher@school.local` | `Teacher123!` |
| **Student** | `aylin.demir@student.local` | `Student123!` |

---

## 📂 Project Structure

```text
StudentManagementSystem/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth and Theme contexts
│   │   ├── layout/         # App layouts (Sidebar, Header)
│   │   ├── pages/          # Page views (Dashboard, Login, Students)
│   │   └── services/       # API call wrappers
│   ├── index.html
│   └── tailwind.config.js
├── data/                   # SQLite database file (ignored in git)
├── scripts/
│   └── seed.js             # Database seeding script
├── src/                    # Node.js/Express Backend
│   ├── config/             # Environment configs
│   ├── db/                 # Database connection and schema
│   ├── middleware/         # Auth and error handling middlewares
│   ├── modules/            # Domain-driven feature modules (auth, students, etc.)
│   └── services/           # External services (Gemini AI)
├── server.js               # Backend entry point
└── package.json            # Root configuration (concurrently scripts)
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/Baris34/StudentManagementSystem/issues).

## 📝 License
This project is licensed under the MIT License.
