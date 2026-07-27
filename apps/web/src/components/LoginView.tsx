import React from 'react';
import type { User } from '../types/user';
import Login from './auth/LoginCard';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
}

const LoginView: React.FC<LoginViewProps> = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-theme p-4 md:p-6">
      <Login />
    </div>
  );
};
export default LoginView;