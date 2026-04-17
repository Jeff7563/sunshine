# Sunshine Frontend - React + Vite + Tailwind CSS

React frontend for Sunshine Motorcycle Management System using Vite, React Router, and Tailwind CSS.

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker Deployment

```bash
# Build image
docker build -t sunshine-frontend .

# Run container
docker run -p 3009:3000 sunshine-frontend
```

## 📁 Project Structure

```
src/
├── components/        # Common UI components (Button, Modal, Loading)
├── hooks/            # Custom hooks (useLocalStorage, useDebounce)
├── services/         # Main API configuration (Axios instance, base URL)
├── types/            # Global types (User, CommonResponse, etc.)
├── utils/            # Helper functions (formatDate, validation)
│
├── features/         # Feature-based modules
│   ├── auth/        # Authentication module
│   │   ├── components/  # Login, ProtectedRoute
│   │   ├── hooks/      # useAuth
│   │   ├── services/   # authApi
│   │   └── types.ts    # Auth types
│   │
│   ├── motorcycles/ # Motorcycles management
│   │   ├── components/  # MotorcycleList
│   │   ├── hooks/      # useMotorcycles
│   │   ├── services/   # motorcyclesApi
│   │   └── types.ts    # Motorcycle types
│   │
│   ├── dashboard/   # Dashboard module
│   │   └── components/
│   │
│   ├── layout/      # Layout module
│   │   └── components/  # Main layout
│   │
│   └── [other features]...
│
├── App.tsx          # Main routing
└── main.tsx         # Entry point
```

## 🛠️ Technologies

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **TypeScript** - Type safety

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_BACKEND_URL=
VITE_APP_TITLE=Sunshine - ระบบจัดการมอเตอร์ไซค์
```

### Backend API Connection

If `VITE_BACKEND_URL` is empty, the frontend falls back to the current browser host on port `3008`. For local development, the Vite `/api` proxy also falls back to `http://localhost:3008`.

## 📦 Available Scripts

- `npm run dev` - Start development server (http://localhost:3009)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

