# Skill2Earn — Local Skill-to-Work Platform

**Tagline:** *Turn Your Skills Into Opportunities.*

Skill2Earn is a full-stack local skill-to-work web platform connecting verified task posters with skilled local individuals for short-term, flexible tasks.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide React, Recharts, Socket.IO Client
- **Backend:** Node.js, Express.js, Socket.IO, Helmet, Multer, JWT, bcryptjs
- **Database:** MongoDB with Mongoose (11 schemas)

## Key Features
1. **Role-Based Authentication & Accounts:** Task Provider, Skill Provider, Both, and Admin roles with JWT & bcrypt.
2. **Rule-Based Transparent Skill Matching Engine:** Calculates match scores using 5 explicit weights (`35%` Skills, `25%` Location, `20%` Availability, `10%` Experience, `10%` Rating) and explains every factor.
3. **Task Poster Verification System (Admin + User):** Unverified users can save task drafts, while only verified Task Providers can publish tasks publicly. Includes private document storage, admin review modal, rejection reason enforcement, and audit logs.
4. **Full Task Workflow State Machine:** `Draft -> Open -> Applied -> Assigned -> In Progress -> Awaiting Confirmation -> Completed` (plus `Cancelled`).
5. **Payment Status Tracking Module:** Tracks direct provider-to-worker payment status (`Pending` / `Completed`) without a payment gateway, enforcing provider-only confirmation after task completion.
6. **Real-Time Messaging & Centralized Notifications:** Socket.IO chat restricted to users with a valid platform relationship.
7. **Ratings, Reviews, Reports & Suspicious Account Detection:** Post-completion mutual reviews, dispute/report moderation, and rule-based suspicious account indicators.

## Getting Started

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI` in `backend/.env`).

### 2. Backend
```bash
cd backend
npm install
npm run dev
```
The backend starts on `http://localhost:5000` and ensures a default administrator account exists (`admin@skill2earn.in` / `Admin@123`) with zero sample user/task data.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Admin Access
- **Admin:** `admin@skill2earn.in` / `Admin@123` (change password after first login in Settings)
- New Task Providers and Skill Providers register directly via `/register`, submit identity verification (and Proof of Work for Skill Providers), and get approved from `/admin/verifications`.
