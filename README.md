# 🌐 Web App - Setup Guide

![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi)
![MySQL](https://img.shields.io/badge/MySQL-3306-4479A1?logo=mysql)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)
![pnpm](https://img.shields.io/badge/pnpm-latest-orange?logo=pnpm)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📦 Requirements

Before running the project, ensure you have:

- **MySQL Server** running on port `3306`
- **Python** installed (for backend)
- **Node.js** with **npm** installed (for frontend)

---

## ⚙ Backend Setup

1. **Clone the repository and navigate to backend folder**

   ```bash
   git clone https://github.com/DashSphere/FYP-LATEST.git
   cd backend
   ```

2. **Create and activate a virtual environment**

   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

   If you get a PowerShell execution policy error:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

   Then activate again:

   ```bash
   venv\Scripts\activate
   ```

3. **Install dependencies**

   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. **Create `.env` file in backend root folder**

   ```env
   MYSQL_USER=root
   MYSQL_PASSWORD=<your mysql root password>
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DB=test

   MAIL_USERNAME=<your email>
   MAIL_PASSWORD=<your app password>

   SECRET_KEY=6766f3fae806703f5387affe654e451e71e3cdd1e32bc7838225e1221d292b8f
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_DAYS=1
   ACCESS_TOKEN_EXPIRE_MINUTES=15
   ```

5. **Run the FastAPI server**

   ```bash
   uvicorn app.main:app --reload
   ```

   📄 API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

6. **If you do any change in the models, make sure to run the commands below to update it in the database structure**

   ```bash
   alembic revision --autogenerate -m "describe your change here"
   ```

   ```
   alembic upgrade head
   ```

---

## 🎨 Frontend Setup

1. **Navigate to frontend folder**

   ```bash
   cd ../frontend
   ```

2. **Install pnpm globally**

   ```bash
   npm install -g pnpm
   ```

3. **Install dependencies**

   ```bash
   pnpm install
   ```

4. **Create `.env` file in frontend folder**

   ```env
   VITE_BASE_URL=http://localhost:8000
   ```

5. **Run the frontend**
   ```bash
   pnpm run dev
   ```
   🌍 Website: [http://localhost:5173](http://localhost:5173)

---

## 🛠 Tech Stack

- **Backend:** FastAPI, Python, MySQL
- **Frontend:** React, Vite, pnpm
- **Database:** MySQL
- **Auth:** JWT
- **Email Service:** SMTP

---

## 📌 Notes

- Backend runs on **port 8000**
- Frontend runs on **port 5173**
- Ensure `.env` files are correctly configured before running

---

💡 **Clone, setup, and start building!** 🚀
