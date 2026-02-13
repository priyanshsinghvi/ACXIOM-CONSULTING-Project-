import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Book, Movie } from '../../types';

interface BooksMoviesManagementProps {
  onBack: () => void;
  onHome: () => void;
}

const CATEGORIES = ['Science', 'Economics', 'Fiction', 'Children', 'Personal Development'];

export const BooksMoviesManagement = ({ onBack, onHome }: BooksMoviesManagementProps) => {
  const [mode, setMode] = useState<'add' | 'update'>('add');
  const [itemType, setItemType] = useState<'book' | 'movie'>('book');
  const [books, setBooks] = useState<Book[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedName, setSelectedName] = useState('');
  const [selectedSerial, setSelectedSerial] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    author_director: '',
    category: 'Science',
    procurement_date: new Date().toISOString().split('T')[0],
    cost: '',
    quantity: '1',
    status: 'Available'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: booksData } = await supabase.from('books').select('*').order('name');
    const { data: moviesData } = await supabase.from('movies').select('*').order('name');
    if (booksData) setBooks(booksData as Book[]);
    if (moviesData) setMovies(moviesData as Movie[]);
  };

  const generateSerialNumber = async (category: string, type: 'book' | 'movie', count: number = 1) => {
    const prefix = category.substring(0, 2).toUpperCase() + (type === 'book' ? 'B' : 'M');
    const table = type === 'book' ? 'books' : 'movies';

    const { data } = await supabase
      .from(table)
      .select('serial_number')
      .like('serial_number', `${prefix}%`)
      .order('serial_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    const serials = [];
    let lastNumber = 0;

    if (data) {
      lastNumber = parseInt(data.serial_number.substring(3));
    }

    for (let i = 0; i < count; i++) {
      serials.push(`${prefix}${String(lastNumber + i + 1).padStart(6, '0')}`);
    }

    return serials;
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.author_director || !formData.category ||
        !formData.procurement_date || !formData.cost || !formData.quantity) {
      setError('All fields are mandatory');
      return;
    }

    const quantity = parseInt(formData.quantity);
    const serials = await generateSerialNumber(formData.category, itemType, quantity);
    const table = itemType === 'book' ? 'books' : 'movies';
    const authorField = itemType === 'book' ? 'author_name' : 'director_name';

    const items = serials.map(serial => ({
      serial_number: serial,
      name: formData.name,
      [authorField]: formData.author_director,
      category: formData.category,
      status: 'Available',
      cost: parseFloat(formData.cost),
      procurement_date: formData.procurement_date
    }));

    const { error: insertError } = await supabase.from(table).insert(items);

    if (insertError) {
      setError(`Failed to add ${itemType}`);
      return;
    }

    setSuccess(`${itemType === 'book' ? 'Book' : 'Movie'} added successfully! Serial numbers: ${serials.join(', ')}`);
    loadData();
    setTimeout(() => {
      setFormData({
        name: '',
        author_director: '',
        category: 'Science',
        procurement_date: new Date().toISOString().split('T')[0],
        cost: '',
        quantity: '1',
        status: 'Available'
      });
      setSuccess('');
    }, 3000);
  };

  const handleNameSelect = (name: string) => {
    setSelectedName(name);
    setSelectedSerial('');
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedName || !selectedSerial || !formData.status) {
      setError('All fields are mandatory');
      return;
    }

    const table = itemType === 'book' ? 'books' : 'movies';
    const { error: updateError } = await supabase
      .from(table)
      .update({ status: formData.status })
      .eq('serial_number', selectedSerial);

    if (updateError) {
      setError(`Failed to update ${itemType}`);
      return;
    }

    setSuccess(`${itemType === 'book' ? 'Book' : 'Movie'} updated successfully!`);
    loadData();
    setTimeout(() => {
      setSelectedName('');
      setSelectedSerial('');
      setSuccess('');
    }, 2000);
  };

  const currentItems = itemType === 'book' ? books : movies;
  const uniqueNames = Array.from(new Set(currentItems.map(item => item.name))).sort();
  const serialsForName = currentItems.filter(item => item.name === selectedName).map(item => item.serial_number);

  return (
    <Layout title="Books/Movies Management" onBack={onBack} onHome={onHome}>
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
              Add
            </button>
            <button
              onClick={() => setMode('update')}
              className={`px-6 py-2 rounded-md font-medium ${
                mode === 'update'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              Update
            </button>
          </div>

          {mode === 'add' ? (
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="book"
                      checked={itemType === 'book'}
                      onChange={(e) => setItemType(e.target.value as 'book')}
                      className="mr-2"
                    />
                    Book
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="movie"
                      checked={itemType === 'movie'}
                      onChange={(e) => setItemType(e.target.value as 'movie')}
                      className="mr-2"
                    />
                    Movie
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {itemType === 'book' ? 'Author' : 'Director'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.author_director}
                  onChange={(e) => setFormData({ ...formData, author_director: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Procurement <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.procurement_date}
                  onChange={(e) => setFormData({ ...formData, procurement_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cost <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity/Copies <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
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
                Add {itemType === 'book' ? 'Book' : 'Movie'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="book"
                      checked={itemType === 'book'}
                      onChange={(e) => setItemType(e.target.value as 'book')}
                      className="mr-2"
                    />
                    Book
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="type"
                      value="movie"
                      checked={itemType === 'movie'}
                      onChange={(e) => setItemType(e.target.value as 'movie')}
                      className="mr-2"
                    />
                    Movie
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedName}
                  onChange={(e) => handleNameSelect(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select {itemType}</option>
                  {uniqueNames.map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              {selectedName && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Serial Number <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedSerial}
                      onChange={(e) => setSelectedSerial(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select serial number</option>
                      {serialsForName.map(serial => (
                        <option key={serial} value={serial}>{serial}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="Available">Available</option>
                      <option value="Issued">Issued</option>
                      <option value="Damaged">Damaged</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                </>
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
      </div>
    </Layout>
  );
};
