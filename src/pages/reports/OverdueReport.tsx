import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Issue } from '../../types';

interface OverdueReportProps {
    onBack: () => void;
    onHome: () => void;
}

export const OverdueReport = ({ onBack, onHome }: OverdueReportProps) => {
    const [overdueIssues, setOverdueIssues] = useState<Issue[]>([]);

    useEffect(() => {
        loadOverdueIssues();
    }, []);

    const loadOverdueIssues = async () => {
        const today = new Date().toISOString().split('T')[0];
        const { data } = await supabase
            .from('issues')
            .select('*')
            .eq('status', 'active')
            .lt('return_date', today)
            .order('return_date');

        if (data) {
            setOverdueIssues(data as Issue[]);
        }
    };

    const calculateFine = (returnDate: string) => {
        const today = new Date();
        const dueDate = new Date(returnDate);
        const daysLate = Math.max(0, Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));
        return daysLate * 10;
    };

    return (
        <Layout title="Overdue Returns" onBack={onBack} onHome={onHome}>
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Overdue Items</h2>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Serial No
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Membership ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date of Issue
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date of Return
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Fine Calculation
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {overdueIssues.map((issue) => (
                                <tr key={issue.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {issue.serial_number}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{issue.item_name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {issue.membership_id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(issue.issue_date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(issue.return_date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                                        Rs. {calculateFine(issue.return_date)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {overdueIssues.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No overdue items found
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};
