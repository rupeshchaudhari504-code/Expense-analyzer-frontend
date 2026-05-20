# AI Smart Receipt & Expense Analyzer

A production-ready, AI-first full-stack FinTech SaaS application that reads invoices and receipts (images or PDFs) using OCR, extracts structured transactions via AI, stores them in MySQL, and visualizes them on an interactive dashboard with smart spending recommendations.

---

## 🚀 Features

- **🔐 Robust Auth:** JWT-secured registration and logins with page redirect protection.
- **📁 Drag & Drop Invoicing:** Drag receipt images/PDFs with real-time Multer uploads.
- **👁️ Real-time OCR:** Uses Tesseract.js to read text characters directly in Node.js.
- **🧠 Generative Parsing:** Deep OpenAI Vision / Text parsing models categorize items, merchants, amounts, payment methods, and compute precision confidence scores.
- **📊 Financial Analytics:** KPI stats (total/monthly spending) and responsive Recharts trends.
- **💡 Smart Insights:** Auto-compares category allocations against last month to flag alerts.
- **💬 Natural Language Query:** Convert simple questions (e.g. *"Show food expenses from last month"*) directly into database queries.

---

## 🛠️ Tech Stack

### Frontend
- React 18, TypeScript, Vite
- Tailwind CSS v4 (with custom premium theme and glassmorphism cards)
- Redux Toolkit for centralized state management
- Recharts (for responsive area and pie allocation charts)
- Lucide React (for premium typography icons)

### Backend
- Node.js, Express, TypeScript
- Sequelize ORM + MySQL
- JWT Auth (bcryptjs password hashing)
- Multer (multipart upload limits & validation)
- Tesseract.js & OpenAI APIs

---

## 📦 Setup & Installation

### Prerequisites
1. Install [Node.js](https://nodejs.org/) (v16+).
2. Install and run a [MySQL Database Server](https://www.mysql.com/).
3. Create a blank database:
   ```sql
   CREATE DATABASE receipt_analyzer;
   ```

---

### Step 1: Configure Backend Environment

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Open `.env` and fill in your database credentials and OpenAI key:
   ```env
   # Server Config
   PORT=5000
   NODE_ENV=development

   # Database Settings (MySQL)
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=receipt_analyzer
   DB_USER=root
   DB_PASSWORD=your_mysql_password

   # Authentication Settings
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRES_IN=7d

   # OpenAI API Configuration (Required for AI insights & Natural language search)
   OPENAI_API_KEY=sk-your-openai-api-key
   ```

---

### Step 2: Install and Run Backend

1. Install all backend dependencies:
   ```bash
   npm install
   ```
2. Start the development server (Sequelize will auto-synchronize tables):
   ```bash
   npm run dev
   ```

---

### Step 3: Configure and Run Frontend

1. Open a new terminal and navigate to the frontend:
   ```bash
   cd frontend
   ```
2. Install all frontend dependencies:
   ```bash
   npm install
   ```
3. Launch the React development server:
   ```bash
   npm run dev
   ```
4. Access the web app in your browser: [http://localhost:5173/](http://localhost:5173/)

---

## 📁 Project Folder Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/       # Environment & Database (Sequelize) configs
│   │   ├── controllers/  # Route handlers (Auth, Receipt, AI, Charts)
│   │   ├── middleware/   # JWT, Multer Uploads, Global error handling
│   │   ├── models/       # Database schemas (User, Receipt, Transaction, Insight)
│   │   ├── routes/       # API paths
│   │   ├── services/     # OCR & OpenAI integration services
│   │   └── utils/        # General helpers
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Protected routes, Sidebars, Layouts
│   │   ├── hooks/        # Typed Redux custom hooks
│   │   ├── pages/        # Login, Register, Dashboard, Upload, History, Search, Insights
│   │   ├── redux/        # Slices (auth, receipt, dashboard, store)
│   │   ├── services/     # Axios API request functions
│   │   ├── types/        # TypeScript interfaces
│   │   ├── utils/        # Date, currency, category styling helpers
│   │   ├── App.css
│   │   ├── index.css     # Premium Tailwind CSS v4 styling rules
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
```
