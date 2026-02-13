import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Issue } from '../../types';
import { FINE_RATE_PER_DAY } from '../../config/constants';

interface ReturnBookProps {
  onBack: () => void;
  onHome: () => void;
  onPayFine: (issueId: string) => void;
}

export const ReturnBook = ({ onBack, onHome, onPayFine }: ReturnBookProps) => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState('');
  const [serialNumbers, setSerialNumbers] = useState<string[]>([]);
  const [selectedSerialNumber, setSelectedSerialNumber] = useState('');
  const [actualReturnDate, setActualReturnDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadIssues();
    const today = new Date().toISOString().split('T')[0];
    setActualReturnDate(today);
  }, []);

  const loadIssues = async () => {
    const { data } = await supabase
      .from('issues')
      .select('*')
      .eq('status', 'active')
      .order('item_name');

    if (data) {
      setIssues(data as Issue[]);
    }
  };

  const handleBookChange = (issueId: string) => {
    setSelectedIssueId(issueId);
    const issue = issues.find(i => i.id === issueId);
    if (issue) {
      const bookIssues = issues.filter(i => i.item_name === issue.item_name && i.status === 'active');
      const serials = bookIssues.map(i => i.serial_number);
      setSerialNumbers(serials);
      setSelectedSerialNumber('');
    }
  };

  const handleSerialNumberChange = (serialNumber: string) => {
    setSelectedSerialNumber(serialNumber);
    const issue = issues.find(i => i.serial_number === serialNumber && i.status === 'active');
    if (issue) {
      setSelectedIssueId(issue.id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedIssueId || !selectedSerialNumber || !actualReturnDate) {
      setError('Please fill all required fields');
      return;
    }

    const issue = issues.find(i => i.id === selectedIssueId);
    if (!issue) {
      setError('Invalid issue selection');
      return;
    }

    const { error: updateError } = await supabase
      .from('issues')
      .update({
        actual_return_date: actualReturnDate,
        status: 'returned',
        remarks
      })
      .eq('id', selectedIssueId);

    if (updateError) {
      setError('Failed to process return');
      return;
    }

    // Update the correct table based on item_type
    const tableName = issue.item_type === 'book' ? 'books' : 'movies';
    await supabase
      .from(tableName)
      .update({ status: 'Available' })
      .eq('id', issue.item_id);

    const returnDateObj = new Date(issue.return_date);
    const actualReturnDateObj = new Date(actualReturnDate);
    const daysLate = Math.max(0, Math.floor((actualReturnDateObj.getTime() - returnDateObj.getTime()) / (1000 * 60 * 60 * 24)));
    const fineAmount = daysLate * FINE_RATE_PER_DAY;


    await supabase.from('fines').insert({
      issue_id: selectedIssueId,
      book_name: issue.item_name,
      author_director: issue.author_director,
      serial_number: issue.serial_number,
      issue_date: issue.issue_date,
      return_date: issue.return_date,
      actual_return_date: actualReturnDate,
      fine_calculated: fineAmount,
      fine_paid: fineAmount === 0,
      remarks
    });

    if (fineAmount > 0) {
      await supabase
        .from('memberships')
        .update({
          amount_pending: supabase.rpc('increment_pending', {
            membership_id: issue.membership_id,
            amount: fineAmount
          })
        })
        .eq('membership_id', issue.membership_id);
    }

    onPayFine(selectedIssueId);
  };

  const selectedIssue = issues.find(i => i.id === selectedIssueId);
  const uniqueBookNames = Array.from(new Set(issues.map(i => i.item_name))).sort();

  return (
    <Layout title="Return Item" onBack={onBack} onHome={onHome}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Return Book/Movie</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Name <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedIssue?.item_name || ''}
                onChange={(e) => {
                  const issue = issues.find(i => i.item_name === e.target.value);
                  if (issue) handleBookChange(issue.id);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select an item</option>
                {uniqueBookNames.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author/Director Name
              </label>
              <input
                type="text"
                value={selectedIssue?.author_director || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Serial Number <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedSerialNumber}
                onChange={(e) => handleSerialNumberChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!selectedIssueId}
              >
                <option value="">Select serial number</option>
                {serialNumbers.map(serial => (
                  <option key={serial} value={serial}>{serial}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Date
              </label>
              <input
                type="date"
                value={selectedIssue?.issue_date || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Return Date
              </label>
              <input
                type="date"
                value={selectedIssue?.return_date || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Actual Return Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={actualReturnDate}
                onChange={(e) => setActualReturnDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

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

            <div className="flex gap-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
              >
                Process Return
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
