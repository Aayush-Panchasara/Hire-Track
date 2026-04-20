# 🚀 HireTrack Mini Project

## 👨‍💻 Author
**AAYUSH PANCHASARA**

---

## 🌐 Live Demo
🔗 [Live link](https://hire-track-rust.vercel.app/)

---

## 🛠️ Tech Stack

**Framework:** Angular (v21.2.x) <br>
**UI Library:** Tailwind CSS <br>
**State Management:** RxJS <br>
**Backend:** Supabase (Authentication + Database) <br>
**Deployment:** Vercel

---

## 📁 Project Structure

**Repository Branch:** assessment/01-hiretrack-mini-project <br>
**Folder:** Assessment\01_HireTrack_Mini_Project


---

## 📌 Project Overview

**HireTrack** is a job application tracking system designed to help users to organize and maintain their job search process efficiently.

---

## ✨ Features

🔐 **Authentication**
  - Secure login using Supabase authentication
  - Session-based access control

📊 **Kanban Board**
  - Drag-and-drop interface
  - Track job stages:
    - Wishlist
    - Applied
    - Interview
    - Offer

➕ **Job Management**
  - Add and manage job applications
  - Move jobs across different stages

🔍 **Search & Filter**
  - Search jobs by company name or role

🔔 **Notifications**
  - Real-time feedback for:
    - Login
    - Job creation
    - Status updates


☁️ **Supabase Integration**
  - Backend as a Service (BaaS)
  - Handles authentication and data storage

---

## ⚙️ Prerequisites

Make sure you have the following installed:

Node.js (v18 or above recommended)
npm (v9+)
Angular CLI (optional)

---

## 🚀 How to Run Locally

### 1. Clone the Repository

- https://github.com/aayushpanchasara-bacancy/Angular-Training-2026/tree/assessment/01-hiretrack-mini-project/Assessment/01_HireTrack_Mini_Project

### 2. Install Dependencies
- npm install

### 3. Setup Environment Variables
- create one file called **environment.ts** at **/src/environments/environments.ts**
- Paste the following code into it.
````
export const environment = {
  SUPABASEURL: 'https://hnbiuymfzpltiqjmmeme.supabase.co',
  SUPABASEKEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhuYml1eW1menBsdGlxam1tZW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2MzM5NzYsImV4cCI6MjA5MTIwOTk3Nn0.MdS3jzZH5dW2LVZ9t7GiLIpgdbEIMexHrDo_cZKm9xQ',
};
````


### 4. Run the Application
- ng serve

### 5. Open in Browser

- http://localhost:4200