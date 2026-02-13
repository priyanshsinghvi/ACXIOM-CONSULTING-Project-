import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Issue } from '../../types';

interface ActiveIssuesReportProps {
    onBack: () => void;
    onHome: () => void;
}

export const ActiveIssuesReport = ({ onBack, onHome }: ActiveIssuesReportProps) => {
    const [issues, setIssues] = useState<Issue[]>([]);

    useEffect(() => {
        loadIssues();
    }, []);

    const loadIssues = async () => {
        const { data } = await supabase
            .from('issues')
            .select('*')
            .eq('status', 'active')
            .order('issue_date', { ascending: false });

        if (data) {
            setIssues(data as Issue[]);
        }
    };

    return (
        <Layout title="Active Issues" onBack={onBack} onHome={onHome}>
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Currently Issued Items</h2>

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
                                    Type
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
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {issues.map((issue) => (
                                <tr key={issue.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {issue.serial_number}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{issue.item_name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                                        {issue.item_type}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {issue.membership_id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(issue.issue_date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(issue.return_date).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {issues.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No active issues found
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};
