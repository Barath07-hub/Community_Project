# VendorConnect – Street Vendor Digital Registry and Support Portal

A modern, responsive full-stack web application connecting **Street Vendors**, **Customers**, and **Municipal Administrators** through digital business registration, transparent verification workflows, public discovery, and civic support.

## Technology Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Backend:** Node.js, Express.js REST API
- **Database:** MongoDB (Mongoose schemas ready via `MONGODB_URI`) with automatic persistent JSON-file fallback (`server/src/data/store.json`) when MongoDB credentials are not configured
- **Security:** `scrypt` password hashing with salt, HMAC-SHA256 signed bearer tokens, role-based access control (`vendor`, `admin`), input sanitization, and upload type/size validation

## Running the Application

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Build the React frontend & start the full-stack server (serves both API and built UI on port 5000):**
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5000` in your browser.

3. **Development mode (separate Vite dev server + Express API):**
   - Terminal 1: `npm run dev:server` (port 5000)
   - Terminal 2: `npm run dev:client` (port 5173 with `/api` proxy)

## Demo Login Credentials
- **Approved Vendor:** `lakshmi@vendor.demo` / `Vendor@123`
- **Pending Vendor:** `prakash@vendor.demo` / `Vendor@123`
- **Rejected Vendor:** `suresh@vendor.demo` / `Vendor@123`
- **Municipal Administrator:** `admin@vendorconnect.gov.in` / `Admin@123`
- **Customers:** No login required — browse `/find-vendors` directly.
