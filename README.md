# Walkthrough - Perfume Management Backoffice

## Project Overview
This project is a complete Backoffice application for managing a Perfume Shop. It is built using **HTML5, CSS3 (Tailwind CSS), and Vanilla JavaScript**. It features a responsive design, a statistical dashboard, and full CRUD operations for managing Perfumes, Brands, Clients, Orders, and Suppliers.

## Features
1.  **Dashboard**: 
    - Real-time statistics (Total Perfumes, Out of Stock, Orders, Revenue).
    - 5 Interactive Charts using `Chart.js`.
2.  **CRUD Management**:
    - Manage 5 Entities: Perfumes, Brands, Clients, Orders, Suppliers.
    - Create, Read, Update, Delete functionalities.
    - **Advanced**: CSV Export and Print/PDF Details View for Perfumes.
3.  **Authentication**:
    - Simulated Login system (`admin` / `admin`).
    - Protected Routes.
4.  **Data Persistence**:
    - Uses `localStorage` to simulate a database. Data persists across reloads.
    - Includes Mock Data Generation logic.

## Technical Details
-   **Architecture**: SPA (Single Page Application) architecture using dynamic module loading.
-   **Styling**: Tailwind CSS via CDN.
-   **Icons**: FontAwesome.
-   **Charts**: Chart.js.

## Usage Guide

### 1. Installation
No installation required (no `npm install`). The project uses CDN links.
Simply open `index.html` or `login.html` in your web browser.
*Note: For strict ES Module security policies in some browsers (like Chrome), you might need to run a local server (e.g., Live Server in VS Code).*

### 2. Login
-   **Username**: `admin`
-   **Password**: `admin`

### 3. Deployment
-   **GitHub Pages**: Push this code to a GitHub repository and enable GitHub Pages in settings pointing to the root directory.
-   **Netlify**: Drag and drop the project folder onto Netlify Drop.

## Structure
```
/
├── index.html          # Main App Shell
├── login.html          # Login Page
├── assets/
│   ├── js/             # Core Logic (Auth, Storage, Router)
│   └── css/            # Styles
├── data/               # Mock Data Generator
└── pages/              # View Modules (Dashboard, CRUDs)
```
