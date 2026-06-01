# CivicFix – Smart Civic Issue Reporting System

A production-level Java Full Stack project for reporting and resolving civic issues.

## Tech Stack
- **Backend:** Java Spring Boot, Spring Security, JWT, JPA, MySQL, Gemini AI.
- **Frontend:** React.js, Tailwind CSS, Axios, React Leaflet, Chart.js.
- **AI:** Gemini 1.5 Flash (Text API) for complaint analysis.

## Project Structure
```text
/civicfix
  ├── backend/        # Spring Boot application
  ├── frontend/       # React Vite application
  ├── database_schema.sql  # MySQL schema
  └── uploads/        # Local storage for images/videos
```

## Setup Instructions

### 1. Database Setup
- Open MySQL Workbench.
- Execute the scripts in `database_schema.sql`.
- Ensure the database `civicfix_db` is created and the initial roles/admin are inserted.

### 2. Backend Setup
- Import the `backend/` folder into Eclipse or VS Code as a Maven project.
- Open `src/main/resources/application.properties`.
- Verify the MySQL username and password (`root` / `Sahana@123`).
- The Gemini API key is already configured.
- Run `CivicFixApplication.java` as a Spring Boot App.

### 3. Frontend Setup
- Open a terminal in the `frontend/` folder.
- Run `npm install` to install dependencies.
- Run `npm run dev` to start the React development server.
- Open `http://localhost:5173` in your browser.

## Default Credentials
- **Admin:** `admin` / `admin123`
- **Citizen:** Register a new account via the UI.

## Features
- **AI Assistant:** When reporting, click "AI Assistant" to automatically categorize and summarize your complaint.
- **Smart Routing:** Admin assigns workers to complaints based on category.
- **Map:** Select the exact location of the issue on an interactive map.
- **Analytics:** Admin dashboard shows real-time trends and category distribution.
- **Proof of Work:** Workers can upload images/videos as proof of resolution.

## API Key Security
The Gemini API key is stored in `application.properties`. In a production environment, use Environment Variables or Secret Manager.
