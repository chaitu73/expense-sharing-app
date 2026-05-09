# SplitEase - Expense Sharing App

A full-stack application to simplify splitting bills and managing shared expenses among friends or roommates.

## Features
- **Group Management**: Create groups with multiple members.
- **Expense Logging**: Track who paid and how the expense is split.
- **Smart Balances**: Automatically calculates who owes whom using a debt simplification algorithm.
- **Premium UI**: Modern glassmorphism design with responsive layouts and smooth transitions.

## Tech Stack
- **Frontend**: React (Vite), React Router, Lucide Icons, Vanilla CSS.
- **Backend**: Node.js, Express, SQLite.
- **Database**: SQLite (No external setup required).

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies for the root, client, and server:
   ```bash
   # From the root directory
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

### Running Locally
You can run both the frontend and backend concurrently from the root directory:
```bash
npm run dev
```
- Frontend will be at `http://localhost:5173`
- Backend API will be at `http://localhost:5000`

## Deployment to GitHub
1. Create a new repository on GitHub.
2. Initialize git in the root folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Full stack expense sharing app"
   ```
3. Connect to your GitHub repo and push:
   ```bash
   git remote add origin <your-repo-url>
   git branch -M main
   git push -u origin main
   ```

## Design Aesthetics
The app features a **Glassmorphism** design system:
- High-contrast typography using the 'Outfit' font.
- Dynamic radial gradients in the background.
- Translucent card backgrounds with blur effects.
- Micro-interactions on buttons and cards.

---
Built with ❤️ by Antigravity
