import { Layout } from '../../components/Layout';
import { Users, BookOpen, UserCog } from 'lucide-react';

interface MaintenanceMenuProps {
  onNavigate: (page: string) => void;
  onBack: () => void;
}

export const MaintenanceMenu = ({ onNavigate, onBack }: MaintenanceMenuProps) => {
  return (
    <Layout title="Maintenance" onHome={onBack}>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">System Maintenance</h2>
          <p className="text-gray-600 mb-8">Select a maintenance task</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              onClick={() => onNavigate('membership')}
              className="flex flex-col items-center p-6 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-all"
            >
              <Users size={48} className="text-blue-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Membership Management</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Add or update memberships
              </span>
            </button>

            <button
              onClick={() => onNavigate('books-movies')}
              className="flex flex-col items-center p-6 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-all"
            >
              <BookOpen size={48} className="text-green-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Books/Movies Management</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Add or update inventory
              </span>
            </button>

            <button
              onClick={() => onNavigate('user')}
              className="flex flex-col items-center p-6 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 hover:border-orange-300 transition-all"
            >
              <UserCog size={48} className="text-orange-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">User Management</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Add or update users
              </span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
