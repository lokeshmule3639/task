'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  name: string;
  mobile: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (mobile: string, otp: string) => Promise<boolean>;
  logout: () => void;
  sendOTP: (mobile: string) => Promise<boolean>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, hasAskedPermission }: { children: ReactNode; hasAskedPermission: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isAuthenticated = !!user;

  const sendOTP = async (mobile: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (mobile.length === 10 && /^\d+$/.test(mobile)) {
        return true;
      }
      return false;
    } catch (error) {
      console.error('Send OTP error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (mobile: string, otp: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (mobile.length === 10 && /^\d+$/.test(mobile) && otp === '123456') {
        const mockUser = { name: 'John Doe', mobile };
        setUser(mockUser);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        sendOTP,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
