import { Layout } from '../components/Layout';
import { Settings, FileText, RefreshCw } from 'lucide-react';

interface AdminHomeProps {
    onNavigate: (page: string) => void;
}

export const AdminHome = ({ onNavigate }: AdminHomeProps) => {
    return (
        <Layout title="Admin Dashboard">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Welcome, Administrator</h2>
                    <p className="text-gray-600 mb-8">Select a module to continue</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <button
                            onClick={() => onNavigate('maintenance')}
                            className="flex flex-col items-center p-6 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-all"
                        >
                            <Settings size={48} className="text-blue-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Maintenance</span>
                            <span className="text-sm text-gray-600 mt-2 text-center">
                                Manage memberships, books, movies, and users
                            </span>
                        </button>

                        <button
                            onClick={() => onNavigate('reports')}
                            className="flex flex-col items-center p-6 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-all"
                        >
                            <FileText size={48} className="text-green-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Reports</span>
                            <span className="text-sm text-gray-600 mt-2 text-center">
                                View master lists and transaction reports
                            </span>
                        </button>

                        <button
                            onClick={() => onNavigate('transactions')}
                            className="flex flex-col items-center p-6 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 hover:border-orange-300 transition-all"
                        >
                            <RefreshCw size={48} className="text-orange-600 mb-4" />
                            <span className="text-lg font-semibold text-gray-900">Transactions</span>
                            <span className="text-sm text-gray-600 mt-2 text-center">
                                Issue books, returns, and fine management
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
};
