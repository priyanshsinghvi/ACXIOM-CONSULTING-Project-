import { useState } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { User } from '../../types';

interface UserManagementProps {
  onBack: () => void;
  onHome: () => void;
}

export const UserManagement = ({ onBack, onHome }: UserManagementProps) => {
  const [userType, setUserType] = useState<'new' | 'existing'>('new');
  const [searchUserId, setSearchUserId] = useState('');
  const [user, setUser] = useState<Partial<User>>({
    name: '',
    user_id: '',
    password: '',
    is_active: true,
    is_admin: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const generateUserId = async () => {
    const { data } = await supabase
      .from('users')
      .select('user_id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      const match = data.user_id.match(/\d+$/);
      if (match) {
        const lastNumber = parseInt(match[0]);
        return `user${lastNumber + 1}`;
      }
    }
    return 'user1';
  };

  const handleSearch = async () => {
    setError('');
    if (!searchUserId) {
      setError('Please enter user ID');
      return;
    }

    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('user_id', searchUserId)
      .maybeSingle();

    if (!data) {
      setError('User not found');
      return;
    }

    setUser(data as User);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user.name) {
      setError('Name is mandatory');
      return;
    }

    if (userType === 'new') {
      if (!user.password) {
        setError('Password is required for new user');
        return;
      }

      const userId = await generateUserId();

      const { error: insertError } = await supabase.from('users').insert({
        user_id: userId,
        name: user.name,
        password: user.password,
        is_active: user.is_active,
        is_admin: user.is_admin
      });

      if (insertError) {
        setError('Failed to add user');
        return;
      }

      setSuccess(`User added successfully! User ID: ${userId}`);
      setTimeout(() => {
        setUser({
          name: '',
          user_id: '',
          password: '',
          is_active: true,
          is_admin: false
        });
        setSuccess('');
      }, 3000);
    } else {
      if (!user.id) {
        setError('Please search for a user first');
        return;
      }

      const updateData: Partial<User> = {
        name: user.name,
        is_active: user.is_active,
        is_admin: user.is_admin
      };

      if (user.password) {
        updateData.password = user.password;
      }

      const { error: updateError } = await supabase
        .from('users')
        .update(updateData)
        .eq('id', user.id);

      if (updateError) {
        setError('Failed to update user');
        return;
      }

      setSuccess('User updated successfully!');
      setTimeout(() => {
        setSearchUserId('');
        setUser({
          name: '',
          user_id: '',
          password: '',
          is_active: true,
          is_admin: false
        });
        setSuccess('');
      }, 2000);
    }
  };

  return (
    <Layout title="User Management" onBack={onBack} onHome={onHome}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Manage System Users</h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="userType"
                  value="new"
                  checked={userType === 'new'}
                  onChange={(e) => setUserType(e.target.value as 'new')}
                  className="mr-2"
                />
                New User
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="userType"
                  value="existing"
                  checked={userType === 'existing'}
                  onChange={(e) => setUserType(e.target.value as 'existing')}
                  className="mr-2"
                />
                Existing User
              </label>
            </div>
          </div>

          {userType === 'existing' && (
            <div className="flex gap-4 mb-6">
              <input
                type="text"
                value={searchUserId}
                onChange={(e) => setSearchUserId(e.target.value)}
                placeholder="Enter User ID"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleSearch}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
              >
                Search
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={user.name}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {userType === 'existing' && user.user_id && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User ID
                </label>
                <input
                  type="text"
                  value={user.user_id}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                  disabled
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password {userType === 'new' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="password"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required={userType === 'new'}
                placeholder={userType === 'existing' ? 'Leave blank to keep current password' : ''}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={user.is_active}
                onChange={(e) => setUser({ ...user, is_active: e.target.checked })}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                Active (Checked = active, Unchecked = inactive)
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isAdmin"
                checked={user.is_admin}
                onChange={(e) => setUser({ ...user, is_admin: e.target.checked })}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <label htmlFor="isAdmin" className="text-sm font-medium text-gray-700">
                Admin (Checked = admin, Unchecked = regular user)
              </label>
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
              {userType === 'new' ? 'Add User' : 'Update User'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};
