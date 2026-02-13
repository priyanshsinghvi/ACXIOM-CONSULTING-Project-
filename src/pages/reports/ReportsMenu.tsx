import { Layout } from '../../components/Layout';
import { BookOpen, Film, Users, BookCheck, AlertCircle, FileText } from 'lucide-react';

interface ReportsMenuProps {
    onNavigate: (page: string) => void;
    onBack: () => void;
}

export const ReportsMenu = ({ onNavigate, onBack }: ReportsMenuProps) => {
    return (
        <Layout title="Reports" onHome={onBack}>
            <div className="max-w-6xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">System Reports</h2>
                    <p className="text-gray-600 mb-8">Select a report to view</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <button
                            onClick={() => onNavigate('books')}
                            className="flex flex-col items-center p-6 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-all"
                        >
                            <BookOpen size={48} className="text-blue-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Master List of Books</span>
                        </button>

                        <button
                            onClick={() => onNavigate('movies')}
                            className="flex flex-col items-center p-6 bg-purple-50 border-2 border-purple-200 rounded-lg hover:bg-purple-100 hover:border-purple-300 transition-all"
                        >
                            <Film size={48} className="text-purple-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Master List of Movies</span>
                        </button>

                        <button
                            onClick={() => onNavigate('memberships')}
                            className="flex flex-col items-center p-6 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-all"
                        >
                            <Users size={48} className="text-green-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Master List of Memberships</span>
                        </button>

                        <button
                            onClick={() => onNavigate('active-issues')}
                            className="flex flex-col items-center p-6 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 hover:border-orange-300 transition-all"
                        >
                            <BookCheck size={48} className="text-orange-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Active Issues</span>
                        </button>

                        <button
                            onClick={() => onNavigate('overdue')}
                            className="flex flex-col items-center p-6 bg-red-50 border-2 border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 transition-all"
                        >
                            <AlertCircle size={48} className="text-red-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Overdue Returns</span>
                        </button>

                        <button
                            onClick={() => onNavigate('requests')}
                            className="flex flex-col items-center p-6 bg-yellow-50 border-2 border-yellow-200 rounded-lg hover:bg-yellow-100 hover:border-yellow-300 transition-all"
                        >
                            <FileText size={48} className="text-yellow-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Issue Requests</span>
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
};
