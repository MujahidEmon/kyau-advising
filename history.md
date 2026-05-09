# KYAU Advising App History

## Project Overview

KYAU Advising is planned as a full-stack mobile advising application for students, faculty advisors, and super admins.

The project will use:

- React Native Expo for the mobile app
- Expo Router for app navigation
- JSX only for frontend files
- NativeWind for mobile styling
- Context API for app-level state
- AsyncStorage for token storage
- Axios for API requests
- Node.js and Express.js for the backend
- MongoDB Native Driver for database operations
- JWT and bcryptjs for secure authentication

This project must not use TypeScript, TSX, Mongoose, Redux, or class components.

---

## Current Project State

The current workspace contains a fresh Expo app setup.

Existing frontend files:

- `app/_layout.jsx`
- `app/index.jsx`
- `global.css`
- `metro.config.js`
- `package.json`

NativeWind is already installed and configured in the project dependencies.

Current app screen:

- `app/_layout.jsx` shows a centered welcome message: `Welcome to KYAU Advising App`
- `app/index.jsx` still contains the default starter message

Backend files have not been created yet.

---

## Development Direction

The application should be built step by step in this order:

1. Create clean frontend and backend folder structure
2. Set up Express backend
3. Connect MongoDB using MongoDB Native Driver
4. Build authentication system
5. Add role-based protected routes
6. Create Expo Router navigation
7. Build screens for each role
8. Connect frontend with backend APIs
9. Add form validation, loading states, and error states
10. Test the application
11. Prepare deployment setup

---

## User Roles

The system has three user roles:

1. Super Admin
2. Faculty
3. Student

Each role must have separate permissions, protected API routes, and role-specific mobile screens.

---

## Authentication History

Authentication requirements:

- Super Admin logs in using email and password
- Faculty logs in using faculty ID and password
- Student logs in using student ID and password
- Faculty and Student first login uses a static password
- After first login, Faculty and Student must change their password
- Users who must change password cannot continue using the app until the password is updated
- JWT token must be stored securely in AsyncStorage
- Backend routes must verify JWT before allowing protected access
- Role-based middleware must protect admin, faculty, and student routes

Recommended authentication data fields:

- `_id`
- `name`
- `email`
- `role`
- `facultyId`
- `studentId`
- `password`
- `mustChangePassword`
- `isActive`
- `createdAt`
- `updatedAt`

---

## Student Feature Plan

Student screens and features:

- Home dashboard
- Advisor information
- Meeting request form
- Meeting request history
- Notices and updates
- Current CGPA
- Semester-wise result list
- Average CGPA calculation
- Result upload during allowed dates
- Profile management
- Forced password change screen

Important student rules:

- Student can request meetings with assigned advisor
- Student can view notices from faculty or admin
- Student can upload results only when super admin opens the result upload window
- Student cannot skip password change after first login

---

## Faculty Feature Plan

Faculty screens and features:

- Faculty dashboard
- Meeting request management
- Approve or reject meeting requests
- Student list
- Search students
- Filter students by batch
- Publish notices
- Notifications
- Profile management
- Forced password change screen

Important faculty rules:

- Faculty can manage only assigned students
- Faculty can publish notices for assigned students or batches
- Faculty cannot access super admin features
- Faculty cannot skip password change after first login

---

## Super Admin Feature Plan

Super Admin screens and features:

- Super admin dashboard
- Faculty management
- Create faculty account
- Update faculty profile
- Assign faculty advisors by batch
- Manage semester promotion
- Open result upload window
- Close result upload window
- View students and faculty overview

Important super admin rules:

- Super Admin controls academic setup
- Super Admin assigns advisors to batches
- Super Admin controls when students can upload results
- Super Admin has the highest permission level

---

## Backend Architecture Plan

Recommended backend folder structure:

```text
backend/
  src/
    config/
      db.js
    controllers/
      authController.js
      facultyController.js
      studentController.js
      meetingController.js
      noticeController.js
      resultController.js
      adminController.js
    middleware/
      authMiddleware.js
      roleMiddleware.js
      errorMiddleware.js
    routes/
      authRoutes.js
      facultyRoutes.js
      studentRoutes.js
      meetingRoutes.js
      noticeRoutes.js
      resultRoutes.js
      adminRoutes.js
    utils/
      generateToken.js
      passwordUtils.js
    app.js
    server.js
  .env
  package.json
```

Backend rules:

- Use Express Router
- Use MongoDB Native Driver only
- Keep database logic clean and simple
- Never use Mongoose
- Hash passwords with bcryptjs
- Sign JWT with a strong secret
- Add centralized error handling
- Validate request data before database operations

---

## Frontend Architecture Plan

Recommended frontend folder structure:

```text
app/
  _layout.jsx
  index.jsx
  (auth)/
    login.jsx
    change-password.jsx
  (student)/
    home.jsx
    meetings.jsx
    notices.jsx
    results.jsx
    profile.jsx
  (faculty)/
    dashboard.jsx
    meetings.jsx
    students.jsx
    notices.jsx
    profile.jsx
  (admin)/
    dashboard.jsx
    faculties.jsx
    advisor-assignments.jsx
    semester-promotion.jsx
    result-window.jsx

src/
  api/
    axiosInstance.js
    authApi.js
    studentApi.js
    facultyApi.js
    adminApi.js
  components/
    common/
      AppButton.jsx
      AppInput.jsx
      LoadingState.jsx
      ErrorState.jsx
      EmptyState.jsx
    cards/
      NoticeCard.jsx
      MeetingCard.jsx
      ResultCard.jsx
  context/
    AuthContext.jsx
  hooks/
    useAuth.js
  utils/
    formatDate.js
    calculateCgpa.js
```

Frontend rules:

- Use JSX files only
- Use functional components
- Use hooks
- Use NativeWind class names for styling
- Keep components reusable
- Keep API calls separate from screens
- Add loading and error states on every async screen
- Use AsyncStorage for token persistence

---

## Database Collection Plan

Recommended MongoDB collections:

- `users`
- `students`
- `faculties`
- `advisorAssignments`
- `meetingRequests`
- `notices`
- `results`
- `settings`

Important settings document:

```js
{
  key: "resultUploadWindow",
  isOpen: false,
  startDate: null,
  endDate: null,
  updatedBy: "superAdminUserId",
  updatedAt: "date"
}
```

---

## API Route Plan

Authentication routes:

- `POST /api/auth/login`
- `POST /api/auth/change-password`
- `GET /api/auth/me`

Student routes:

- `GET /api/students/me`
- `GET /api/students/advisor`
- `POST /api/meetings`
- `GET /api/meetings/my`
- `GET /api/notices`
- `GET /api/results/my`
- `POST /api/results`

Faculty routes:

- `GET /api/faculty/dashboard`
- `GET /api/faculty/students`
- `GET /api/faculty/meetings`
- `PATCH /api/faculty/meetings/:id/status`
- `POST /api/notices`

Super Admin routes:

- `POST /api/admin/faculties`
- `GET /api/admin/faculties`
- `PATCH /api/admin/faculties/:id`
- `POST /api/admin/advisor-assignments`
- `POST /api/admin/semester-promotion`
- `PATCH /api/admin/result-upload-window`

---

## UI Design Direction

The mobile UI should feel modern, clean, and academic.

Recommended UI style:

- Clear dashboard sections
- Simple card-based layouts
- Readable typography
- Professional color system
- Friendly empty states
- Loading indicators for every API request
- Error messages that explain what went wrong
- Large tap targets for mobile users

Avoid:

- Messy inline styles
- Overcrowded screens
- Missing loading states
- Missing error states
- Hardcoded API calls inside screen components

---

## Common Mistakes To Avoid

- Do not create `.tsx` files
- Do not use TypeScript
- Do not install or use Mongoose
- Do not use Redux
- Do not store JWT only in memory
- Do not allow Faculty or Student users to skip first password change
- Do not mix admin, faculty, and student permissions
- Do not write database logic directly inside route files
- Do not build screens before planning navigation and authentication flow

---

## Next Implementation Step

The next recommended step is to replace the starter Expo screen with a clean app entry flow:

1. Create `src/context/AuthContext.jsx`
2. Create `src/api/axiosInstance.js`
3. Create `app/(auth)/login.jsx`
4. Update `app/_layout.jsx` for navigation and auth state
5. Create placeholder dashboards for Student, Faculty, and Super Admin

After the frontend structure is stable, the backend can be added with Express, MongoDB Native Driver, JWT, and role-based middleware.
