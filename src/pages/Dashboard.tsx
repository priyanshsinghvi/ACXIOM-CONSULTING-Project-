import { AdminHome } from './AdminHome';
import { UserHome } from './UserHome';
import { useAuth } from '../context/AuthContext';

interface DashboardProps {
    onNavigate: (page: string) => void;
    onLogout: () => void;
}

export const Dashboard = ({ onNavigate, onLogout }: DashboardProps) => {
    const { user } = useAuth();

    if (!user) {
        return null;
    }

    if (user.is_admin) {
        return <AdminHome onNavigate={onNavigate} onLogout={onLogout} />;
    }

    return <UserHome onNavigate={onNavigate} onLogout={onLogout} />;
};
