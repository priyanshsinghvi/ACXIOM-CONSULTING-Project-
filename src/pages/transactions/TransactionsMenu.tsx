import { Layout } from '../../components/Layout';
import { Search, BookPlus, BookMinus, DollarSign } from 'lucide-react';

interface TransactionsMenuProps {
  onNavigate: (page: string) => void;
  onBack: () => void;
}

export const TransactionsMenu = ({ onNavigate, onBack }: TransactionsMenuProps) => {
  return (
    <Layout title="Transactions" onHome={onBack}>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction Management</h2>
          <p className="text-gray-600 mb-8">Select a transaction type</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => onNavigate('availability')}
              className="flex flex-col items-center p-6 bg-blue-50 border-2 border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-all"
            >
              <Search size={48} className="text-blue-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Book Availability</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Check availability and search books
              </span>
            </button>

            <button
              onClick={() => onNavigate('issue')}
              className="flex flex-col items-center p-6 bg-green-50 border-2 border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-all"
            >
              <BookPlus size={48} className="text-green-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Issue Book/Movie</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Issue books and movies to members
              </span>
            </button>

            <button
              onClick={() => onNavigate('return')}
              className="flex flex-col items-center p-6 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 hover:border-orange-300 transition-all"
            >
              <BookMinus size={48} className="text-orange-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Return Book/Movie</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                Process book and movie returns
              </span>
            </button>

            <button
              onClick={() => onNavigate('fine')}
              className="flex flex-col items-center p-6 bg-red-50 border-2 border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 transition-all"
            >
              <DollarSign size={48} className="text-red-600 mb-4" />
              <span className="text-lg font-semibold text-gray-900">Pay Fine</span>
              <span className="text-sm text-gray-600 mt-2 text-center">
                View and pay pending fines
              </span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};
