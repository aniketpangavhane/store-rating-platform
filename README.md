# Store Rating & Management Platform

A full-stack role-based web application that allows users to browse and rate stores, store owners to view customer feedback, and admins to manage users and stores.

---

## 🚀 Features

### 👤 User
- Register & Login
- Browse stores
- Search stores by name or address
- Rate stores (1–5 stars)
- View personal rating per store
- Change password securely

### 🏪 Store Owner
- View owned store dashboard
- View customer ratings
- Average rating calculation

### 🛠 Admin
- Manage users (Create, Edit, Delete, Search)
- Manage stores (Create, Edit, Delete, Assign owner)
- Dashboard statistics (users, stores, ratings)

---

## 🔐 Authentication & Security
- JWT based authentication
- Role-based authorization
- Secure password hashing with bcrypt
- Strong password validation

---

## 🧰 Tech Stack

### Frontend
- React
- React Router
- Axios
- Tailwind CSS

### Backend
- Node.js
- Express.js
- Sequelize ORM
- PostgreSQL

### Auth & Security
- JWT
- bcryptjs

---

## ⚙️ Setup Instructions

### Backend
```bash
cd backend
npm install
npm run dev
