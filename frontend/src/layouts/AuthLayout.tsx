// Auth Layout - ครอบหน้า Authentication (Login, Register, etc.)
import { ReactNode } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-800 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
            🌞 Sunshine
          </h1>
          <p className="text-gray-600 text-sm">Motorcycle Management System</p>
        </div>

        {/* Content */}
        <div>
          {children}
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Sunshine Motorcycle Management © 2024</p>
        </div>
      </div>

    </div>
  ); 
};

// asdea

export default AuthLayout;