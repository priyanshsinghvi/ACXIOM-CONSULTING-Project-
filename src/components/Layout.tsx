import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, LogOut } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  title: string;
  onHome?: () => void;
  onBack?: () => void;
}

export const Layout = ({ children, title, onHome, onBack }: LayoutProps) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleHome = () => {
    if (onHome) {
      onHome();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              {onBack && (
                <button
                  onClick={onBack}
                  className="text-gray-600 hover:text-gray-900 font-medium"
                >
                  ← Back
                </button>
              )}
              <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            </div>
            {user && (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  {user.name} {user.is_admin && '(Admin)'}
                </span>
                {onHome && (
                  <button
                    onClick={handleHome}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    <Home size={16} />
                    Home
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                  <LogOut size={16} />
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};
