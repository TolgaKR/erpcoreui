import { createContext } from 'react';
import type { User as AppUser } from '../types/auth';

export interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: AppUser | null;
  login: (token: string, userData: AppUser) => void;
  logout: () => void;
  loading: boolean;
  resetIdleTimer: () => void; // Idle timer'ı sıfırlamak için
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);


