import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Fine } from '../../types';

interface PayFineProps {
  onBack: () => void;
  onHome: () => void;
  issueId?: string;
}

export const PayFine = ({ onBack, onHome, issueId }: PayFineProps) => {
  const [fine, setFine] = useState<Fine | null>(null);
  const [unpaidFines, setUnpaidFines] = useState<Fine[]>([]);
  const [selectedFineId, setSelectedFineId] = useState('');
  const [finePaid, setFinePaid] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingMode, setLoadingMode] = useState(true);

  useEffect(() => {
    if (issueId) {
      // Direct mode: load specific fine
      loadFine(issueId);
      setLoadingMode(false);
    } else {
      // Standalone mode: load all unpaid fines
      loadUnpaidFines();
    }
  }, [issueId]);

  const loadUnpaidFines = async () => {
    const { data } = await supabase
      .from('fines')
      .select('*')
      .eq('fine_paid', false)
      .gt('fine_calculated', 0)
      .order('created_at', { ascending: false });

    if (data) {
      setUnpaidFines(data as Fine[]);
      setLoadingMode(false);
    }
  };

  const loadFine = async (id: string) => {
    const { data } = await supabase
      .from('fines')
      .select('*')
      .eq('issue_id', id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      const fineData = data as Fine;
      setFine(fineData);
      setRemarks(fineData.remarks || '');
      setFinePaid(fineData.fine_paid || fineData.fine_calculated === 0);
    }
  };

  const handleFineSelection = async (fineId: string) => {
    setSelectedFineId(fineId);
    const selected = unpaidFines.find(f => f.id === fineId);
    if (selected) {
      setFine(selected);
      setRemarks(selected.remarks || '');
      setFinePaid(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fine) {
      setError('No fine data available');
      return;
    }

    if (fine.fine_calculated > 0 && !finePaid) {
      setError('Please pay the fine to complete return');
      return;
    }

    const { error: updateError } = await supabase
      .from('fines')
      .update({
        fine_paid: finePaid,
        remarks
      })
      .eq('id', fine.id);

    if (updateError) {
      setError('Failed to update fine payment');
      return;
    }

    if (finePaid && fine.fine_calculated > 0) {
      const { data: issueData } = await supabase
        .from('issues')
        .select('membership_id')
        .eq('id', fine.issue_id)
        .maybeSingle();

      if (issueData) {
        const { data: membershipData } = await supabase
          .from('memberships')
          .select('amount_pending')
          .eq('membership_id', issueData.membership_id)
          .maybeSingle();

        if (membershipData) {
          const newPending = Math.max(0, membershipData.amount_pending - fine.fine_calculated);
          await supabase
            .from('memberships')
            .update({ amount_pending: newPending })
            .eq('membership_id', issueData.membership_id);
        }
      }
    }

    setSuccess('Transaction completed successfully!');
    setTimeout(() => {
      onBack();
    }, 2000);
  };

  // Loading state
  if (loadingMode) {
    return (
      <Layout title="Pay Fine" onBack={onBack} onHome={onHome}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Standalone mode: Show fine selection
  if (!issueId && !fine) {
    return (
      <Layout title="Pay Fine" onBack={onBack} onHome={onHome}>
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Select Fine to Pay</h2>

            {unpaidFines.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No unpaid fines found
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select an unpaid fine <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedFineId}
                    onChange={(e) => handleFineSelection(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Choose a fine...</option>
                    {unpaidFines.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.book_name} - {f.serial_number} - Rs. {f.fine_calculated.toFixed(2)} (Due: {new Date(f.return_date).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Serial Number</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Return Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fine Amount</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {unpaidFines.map((f) => (
                        <tr
                          key={f.id}
                          className={`hover:bg-gray-50 cursor-pointer ${selectedFineId === f.id ? 'bg-blue-50' : ''}`}
                          onClick={() => handleFineSelection(f.id)}
                        >
                          <td className="px-4 py-4 text-sm text-gray-900">{f.book_name}</td>
                          <td className="px-4 py-4 text-sm text-gray-900">{f.serial_number}</td>
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {new Date(f.return_date).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-4 text-sm font-bold text-red-600">
                            Rs. {f.fine_calculated.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  // Fine details view (both modes)
  if (!fine) {
    return (
      <Layout title="Pay Fine" onBack={onBack} onHome={onHome}>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600">Loading fine details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Pay Fine" onBack={onBack} onHome={onHome}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Fine Payment</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Book Name
                </label>
                <input
                  type="text"
                  value={fine.book_name}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Author
                </label>
                <input
                  type="text"
                  value={fine.author_director}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serial Number
              </label>
              <input
                type="text"
                value={fine.serial_number}
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                disabled
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Issue Date
                </label>
                <input
                  type="date"
                  value={fine.issue_date}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Return
                </label>
                <input
                  type="date"
                  value={fine.return_date}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Actual Return
                </label>
                <input
                  type="date"
                  value={fine.actual_return_date}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Fine Calculated:</span>
                <span className="text-lg font-bold text-red-600">
                  Rs. {fine.fine_calculated.toFixed(2)}
                </span>
              </div>
              {fine.fine_calculated > 0 && (
                <p className="text-xs text-gray-600">
                  Rs. 10 per day after due date
                </p>
              )}
            </div>

            {fine.fine_calculated > 0 && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="finePaid"
                  checked={finePaid}
                  onChange={(e) => setFinePaid(e.target.checked)}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <label htmlFor="finePaid" className="text-sm font-medium text-gray-700">
                  Fine Paid
                </label>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Remarks
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
                {success}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={onBack}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};
