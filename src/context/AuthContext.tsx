import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (userId: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('library_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    // Small timeout to allow UI to render even if supabase is slow
    const timer = setTimeout(() => setIsLoading(false), 100);
    return () => clearTimeout(timer);
  }, []);

  const login = async (userId: string, password: string): Promise<boolean> => {
    const { supabase } = await import('../lib/supabase');
    const { comparePassword, isPasswordHashed } = await import('../lib/passwordUtils');

    // First, get the user by user_id only
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      return false;
    }

    // Check if password matches (supports both hashed and plain text for migration)
    const storedPassword = data.password;
    let passwordMatches = false;

    if (isPasswordHashed(storedPassword)) {
      // Password is hashed, use bcrypt compare
      passwordMatches = await comparePassword(password, storedPassword);
    } else {
      // Old plain text password (backward compatibility during migration)
      passwordMatches = password === storedPassword;
    }

    if (!passwordMatches) {
      return false;
    }

    setUser(data as User);
    localStorage.setItem('library_user', JSON.stringify(data));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('library_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
