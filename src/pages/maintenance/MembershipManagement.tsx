import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Membership } from '../../types';

interface MembershipManagementProps {
  onBack: () => void;
  onHome: () => void;
}

export const MembershipManagement = ({ onBack, onHome }: MembershipManagementProps) => {
  const [mode, setMode] = useState<'add' | 'update'>('add');
  const [searchId, setSearchId] = useState('');
  const [membership, setMembership] = useState<Partial<Membership>>({
    first_name: '',
    last_name: '',
    contact_number: '',
    contact_address: '',
    aadhar_card_no: '',
    start_date: new Date().toISOString().split('T')[0],
    status: 'Active'
  });
  const [duration, setDuration] = useState<'6' | '12' | '24'>('6');
  const [action, setAction] = useState<'extend' | 'remove'>('extend');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (membership.start_date) {
      calculateEndDate(membership.start_date, duration);
    }
  }, [membership.start_date, duration]);

  const calculateEndDate = (startDate: string, months: string) => {
    const date = new Date(startDate);
    date.setMonth(date.getMonth() + parseInt(months));
    setMembership(prev => ({ ...prev, end_date: date.toISOString().split('T')[0] }));
  };

  const handleSearch = async () => {
    setError('');
    if (!searchId) {
      setError('Please enter membership ID');
      return;
    }

    const { data } = await supabase
      .from('memberships')
      .select('*')
      .eq('membership_id', searchId)
      .maybeSingle();

    if (!data) {
      setError('Membership not found');
      return;
    }

    setMembership(data as Membership);
  };

  const generateMembershipId = async () => {
    const { data } = await supabase
      .from('memberships')
      .select('membership_id')
      .order('membership_id', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      const lastId = parseInt(data.membership_id.replace('MEM', ''));
      return `MEM${String(lastId + 1).padStart(3, '0')}`;
    }
    return 'MEM001';
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!membership.first_name || !membership.last_name || !membership.contact_number ||
        !membership.contact_address || !membership.aadhar_card_no || !membership.start_date) {
      setError('All fields are mandatory');
      return;
    }

    const membershipId = await generateMembershipId();

    const { error: insertError } = await supabase.from('memberships').insert({
      membership_id: membershipId,
      first_name: membership.first_name,
      last_name: membership.last_name,
      contact_number: membership.contact_number,
      contact_address: membership.contact_address,
      aadhar_card_no: membership.aadhar_card_no,
      start_date: membership.start_date,
      end_date: membership.end_date,
      status: 'Active',
      amount_pending: 0
    });

    if (insertError) {
      setError('Failed to add membership');
      return;
    }

    setSuccess(`Membership added successfully! ID: ${membershipId}`);
    setTimeout(() => {
      setMembership({
        first_name: '',
        last_name: '',
        contact_number: '',
        contact_address: '',
        aadhar_card_no: '',
        start_date: new Date().toISOString().split('T')[0],
        status: 'Active'
      });
      setSuccess('');
    }, 3000);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!membership.membership_id) {
      setError('Please search for a membership first');
      return;
    }

    if (action === 'remove') {
      const { error: updateError } = await supabase
        .from('memberships')
        .update({ status: 'Inactive' })
        .eq('membership_id', membership.membership_id);

      if (updateError) {
        setError('Failed to update membership');
        return;
      }

      setSuccess('Membership removed successfully');
    } else {
      const currentEndDate = new Date(membership.end_date!);
      currentEndDate.setMonth(currentEndDate.getMonth() + parseInt(duration));

      const { error: updateError } = await supabase
        .from('memberships')
        .update({ end_date: currentEndDate.toISOString().split('T')[0] })
        .eq('membership_id', membership.membership_id);

      if (updateError) {
        setError('Failed to extend membership');
        return;
      }

      setSuccess('Membership extended successfully');
    }

    setTimeout(() => {
      setSearchId('');
      setMembership({
        first_name: '',
        last_name: '',
        contact_number: '',
        contact_address: '',
        aadhar_card_no: '',
        start_date: new Date().toISOString().split('T')[0],
        status: 'Active'
      });
      setSuccess('');
    }, 2000);
  };

  return (
    <Layout title="Membership Management" onBack={onBack} onHome={onHome}>
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setMode('add')}
              className={`px-6 py-2 rounded-md font-medium ${
                mode === 'add'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Add Membership
            </button>
            <button
              onClick={() => setMode('update')}
              className={`px-6 py-2 rounded-md font-medium ${
                mode === 'update'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Update Membership
            </button>
          </div>

          {mode === 'add' ? (
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={membership.first_name}
                    onChange={(e) => setMembership({ ...membership, first_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={membership.last_name}
                    onChange={(e) => setMembership({ ...membership, last_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={membership.contact_number}
                  onChange={(e) => setMembership({ ...membership, contact_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={membership.contact_address}
                  onChange={(e) => setMembership({ ...membership, contact_address: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhar Card No <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={membership.aadhar_card_no}
                  onChange={(e) => setMembership({ ...membership, aadhar_card_no: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={membership.start_date}
                  onChange={(e) => setMembership({ ...membership, start_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Membership Duration <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="duration"
                      value="6"
                      checked={duration === '6'}
                      onChange={(e) => setDuration(e.target.value as '6')}
                      className="mr-2"
                    />
                    6 months
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="duration"
                      value="12"
                      checked={duration === '12'}
                      onChange={(e) => setDuration(e.target.value as '12')}
                      className="mr-2"
                    />
                    1 year
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="duration"
                      value="24"
                      checked={duration === '24'}
                      onChange={(e) => setDuration(e.target.value as '24')}
                      className="mr-2"
                    />
                    2 years
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={membership.end_date}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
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

              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
              >
                Add Membership
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter Membership ID"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={handleSearch}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                >
                  Search
                </button>
              </div>

              {membership.membership_id && (
                <form onSubmit={handleUpdateSubmit} className="space-y-4 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      value={`${membership.first_name} ${membership.last_name}`}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                      disabled
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={membership.start_date}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                        disabled
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current End Date
                      </label>
                      <input
                        type="date"
                        value={membership.end_date}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                        disabled
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <input
                      type="text"
                      value={membership.status}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                      disabled
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Action <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="action"
                          value="extend"
                          checked={action === 'extend'}
                          onChange={(e) => setAction(e.target.value as 'extend')}
                          className="mr-2"
                        />
                        Extend Membership
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="action"
                          value="remove"
                          checked={action === 'remove'}
                          onChange={(e) => setAction(e.target.value as 'remove')}
                          className="mr-2"
                        />
                        Remove Membership
                      </label>
                    </div>
                  </div>

                  {action === 'extend' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Extension Duration
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="extendDuration"
                            value="6"
                            checked={duration === '6'}
                            onChange={(e) => setDuration(e.target.value as '6')}
                            className="mr-2"
                          />
                          6 months
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="extendDuration"
                            value="12"
                            checked={duration === '12'}
                            onChange={(e) => setDuration(e.target.value as '12')}
                            className="mr-2"
                          />
                          1 year
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="extendDuration"
                            value="24"
                            checked={duration === '24'}
                            onChange={(e) => setDuration(e.target.value as '24')}
                            className="mr-2"
                          />
                          2 years
                        </label>
                      </div>
                    </div>
                  )}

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

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
                  >
                    Update
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
