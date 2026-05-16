# KYAU Advising App

A modern university student advising mobile application built with React Native, Expo, Node.js, Express.js, and MongoDB.

The application helps students, faculty advisors, and administrators manage academic advising activities efficiently through a centralized mobile platform.

---

# Features

## Authentication & Security

* JWT-based Authentication
* Role-based Access Control
* Secure Password Management
* Protected Routes
* Session Management

---

# Student Features

* Student Dashboard
* View Academic Notices
* View Semester Results
* Profile Management
* Advisor Information
* Meeting Requests
* Notifications
* Course Advising Requests
* Academic Progress Tracking

---

# Faculty / Advisor Features

* Faculty Dashboard
* Student Advising Management
* Approve/Reject Advising Requests
* Schedule Meetings
* Send Notifications
* Student Progress Monitoring
* Advisor Profile Management

---

# Admin Features

* Admin Dashboard
* Manage Students
* Manage Faculty Members
* Assign Advisors
* Manage Departments
* Batch Management
* System Notifications
* User Management
* Analytics & Monitoring

---

# Tech Stack

## Frontend

* React Native
* Expo Router
* Axios
* Context API
* NativeWind / Tailwind CSS

## Backend

* Node.js
* Express.js
* MongoDB
* JWT Authentication
* bcrypt.js

---

# Project Structure

```bash
KYAU-Advising-App/
│
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (student)/
│   │   ├── (faculty)/
│   │   └── (admin)/
│   │
│   ├── components/
│   ├── context/
│   ├── services/
│   └── assets/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── utils/
│   │   └── config/
│   │
│   └── server.js
│
└── README.md
```

---

# User Roles

## 1. Student

Students can:

* View academic information
* Request advising
* Track academic progress
* Receive notifications
* Schedule meetings with advisors

## 2. Faculty / Advisor

Faculty members can:

* Manage assigned students
* Approve advising requests
* Monitor student progress
* Schedule advising meetings
* Send notifications

## 3. Admin

Admins can:

* Manage the entire system
* Assign advisors
* Manage users
* Monitor system activity
* Control departments and batches

---

# Installation Guide

## Clone Repository

```bash
git clone https://github.com/your-username/kyau-advising-app.git
```

---

# Frontend Setup

```bash
cd frontend
npm install
npx expo start
```

---

# Backend Setup

```bash
cd backend
npm install
npm run dev
```

---

# Environment Variables

Create a `.env` file inside backend folder.

```env
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
```

---

# API Modules

## Authentication APIs

* Login
* Register
* Change Password
* Protected Routes

## Student APIs

* Student Profile
* Advising Requests
* Notices
* Results

## Faculty APIs

* Meeting Management
* Student Monitoring
* Notifications

## Admin APIs

* Manage Students
* Manage Faculty
* Assign Advisors

---

# Database Collections

## Users Collection

```js
{
  name,
  email,
  password,
  role,
  department,
  batch,
  studentId,
  facultyId
}
```

## Advising Requests

```js
{
  studentId,
  advisorId,
  requestedCourses,
  status
}
```

## Meetings

```js
{
  advisorId,
  studentId,
  meetingDate,
  topic,
  status
}
```

## Notifications

```js
{
  userId,
  title,
  message,
  read
}
```

---

# Future Improvements

* Real-time Chat System
* AI-based Course Recommendation
* Push Notifications
* Video Meeting Integration
* GPA Prediction System
* Smart Advisor Assignment
* Real-time Academic Analytics


---

# Screenshots

## Login

<img src="./screenshots/login.jpeg" alt="Login Screen" width="260" />

## Admin Screens

<p>
  <img src="./screenshots/admin1.jpeg" alt="Admin Dashboard" width="260" />
  <img src="./screenshots/admin2.jpeg" alt="Admin Students" width="260" />
  <img src="./screenshots/admin3.jpeg" alt="Admin Faculty" width="260" />
  <img src="./screenshots/admin4.jpeg" alt="Admin Assign Advisor" width="260" />
  <img src="./screenshots/admin5.jpeg" alt="Admin Settings" width="260" />
</p>

## Faculty Screens

<p>
  <img src="./screenshots/fac1.jpeg" alt="Faculty Dashboard" width="260" />
  <img src="./screenshots/fac2.jpeg" alt="Faculty Students" width="260" />
  <img src="./screenshots/fac3.jpeg" alt="Faculty Profile" width="260" />
</p>

## Student Screens

<p>
  <img src="./screenshots/std1.jpeg" alt="Student Dashboard" width="260" />
  <img src="./screenshots/std2.jpeg" alt="Student Advisor" width="260" />
  <img src="./screenshots/std3.jpeg" alt="Student Notices" width="260" />
  <img src="./screenshots/std4.jpeg" alt="Student Results" width="260" />
  <img src="./screenshots/std5.jpeg" alt="Student Meeting Request" width="260" />
  <img src="./screenshots/std6.jpeg" alt="Student Profile" width="260" />
</p>

---

# Deployment

## Frontend

* Expo EAS Build
* Android APK Build

## Backend

* Render
* Railway
* VPS / Cloud Deployment

---

# Git Workflow

```bash
main
frontend-student
frontend-admin
backend-auth
backend-features
```

---

# Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

# License

This project is developed for educational and academic purposes.

---

# Authors

Developed by the KYAU Advising App Team.

---

# Support

If you like this project, give it a ⭐ on GitHub.
