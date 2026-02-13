import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { IssueRequest } from '../../types';
import { Check } from 'lucide-react';

interface IssueRequestsReportProps {
  onBack: () => void;
  onHome: () => void;
}

export const IssueRequestsReport = ({ onBack, onHome }: IssueRequestsReportProps) => {
  const [requests, setRequests] = useState<IssueRequest[]>([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    const { data } = await supabase
      .from('issue_requests')
      .select('*')
      .order('requested_date', { ascending: false });

    if (data) {
      setRequests(data as IssueRequest[]);
    }
  };

  const handleFulfill = async (requestId: string) => {
    setError('');
    setSuccess('');

    const today = new Date().toISOString().split('T')[0];
    const { error: updateError } = await supabase
      .from('issue_requests')
      .update({
        status: 'fulfilled',
        fulfilled_date: today
      })
      .eq('id', requestId);

    if (updateError) {
      setError('Failed to fulfill request');
      return;
    }

    setSuccess('Request marked as fulfilled');
    setTimeout(() => setSuccess(''), 3000);
    loadRequests(); // Reload the list
  };

  return (
    <Layout title="Issue Requests" onBack={onBack} onHome={onHome}>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Issue Requests</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm mb-4">
            {success}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Membership ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name of Book/Movie
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requested Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Request Fulfilled Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.membership_id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{request.item_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(request.requested_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.fulfilled_date
                      ? new Date(request.fulfilled_date).toLocaleDateString()
                      : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${request.status === 'fulfilled'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                      }`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {request.status === 'pending' ? (
                      <button
                        onClick={() => handleFulfill(request.id)}
                        className="inline-flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                      >
                        <Check size={16} className="mr-1" />
                        Fulfill
                      </button>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {requests.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No issue requests found
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
