import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Book, Movie, Membership } from '../../types';

interface BookIssueProps {
  onBack: () => void;
  onHome: () => void;
  preSelectedBook?: Book | null;
}

export const BookIssue = ({ onBack, onHome, preSelectedBook }: BookIssueProps) => {
  const [itemType, setItemType] = useState<'book' | 'movie'>('book');
  const [books, setBooks] = useState<Book[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [membershipId, setMembershipId] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
    const today = new Date().toISOString().split('T')[0];
    setIssueDate(today);
    const return15Days = new Date();
    return15Days.setDate(return15Days.getDate() + 15);
    setReturnDate(return15Days.toISOString().split('T')[0]);
  }, [itemType]);

  useEffect(() => {
    if (preSelectedBook) {
      setItemType('book');
      setSelectedItemId(preSelectedBook.id);
    }
  }, [preSelectedBook]);

  const loadData = async () => {
    if (itemType === 'book') {
      const { data: booksData } = await supabase
        .from('books')
        .select('*')
        .eq('status', 'Available')
        .order('name');
      if (booksData) setBooks(booksData as Book[]);
    } else {
      const { data: moviesData } = await supabase
        .from('movies')
        .select('*')
        .eq('status', 'Available')
        .order('name');
      if (moviesData) setMovies(moviesData as Movie[]);
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: membershipsData } = await supabase
      .from('memberships')
      .select('*')
      .eq('status', 'Active')
      .gte('end_date', today) // Only show memberships that haven't expired
      .order('membership_id');

    if (membershipsData) setMemberships(membershipsData as Membership[]);
  };

  const handleIssueDateChange = (date: string) => {
    setIssueDate(date);
    const returnDateObj = new Date(date);
    returnDateObj.setDate(returnDateObj.getDate() + 15);
    setReturnDate(returnDateObj.toISOString().split('T')[0]);
  };

  const handleReturnDateChange = (date: string) => {
    const issueDateObj = new Date(issueDate);
    const returnDateObj = new Date(date);
    const maxReturnDate = new Date(issueDate);
    maxReturnDate.setDate(maxReturnDate.getDate() + 15);

    if (returnDateObj > maxReturnDate) {
      setError('Return date cannot be more than 15 days from issue date');
      return;
    }

    if (returnDateObj < issueDateObj) {
      setError('Return date cannot be earlier than issue date');
      return;
    }

    setError('');
    setReturnDate(date);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedItemId || !membershipId || !issueDate || !returnDate) {
      setError('Please fill all required fields');
      return;
    }

    let itemData;
    let tableName: string;

    if (itemType === 'book') {
      const selectedBook = books.find(b => b.id === selectedItemId);
      if (!selectedBook) {
        setError('Invalid book selection');
        return;
      }
      itemData = {
        serial_number: selectedBook.serial_number,
        item_name: selectedBook.name,
        author_director: selectedBook.author_name,
      };
      tableName = 'books';
    } else {
      const selectedMovie = movies.find(m => m.id === selectedItemId);
      if (!selectedMovie) {
        setError('Invalid movie selection');
        return;
      }
      itemData = {
        serial_number: selectedMovie.serial_number,
        item_name: selectedMovie.name,
        author_director: selectedMovie.director_name,
      };
      tableName = 'movies';
    }

    const { error: issueError } = await supabase.from('issues').insert({
      item_type: itemType,
      item_id: selectedItemId,
      ...itemData,
      membership_id: membershipId,
      issue_date: issueDate,
      return_date: returnDate,
      remarks,
      status: 'active'
    });

    if (issueError) {
      setError(`Failed to issue ${itemType}`);
      return;
    }

    await supabase
      .from(tableName)
      .update({ status: 'Issued' })
      .eq('id', selectedItemId);

    setSuccess(`${itemType === 'book' ? 'Book' : 'Movie'} issued successfully!`);
    setTimeout(() => {
      onBack();
    }, 2000);
  };

  const selectedItem = itemType === 'book'
    ? books.find(b => b.id === selectedItemId)
    : movies.find(m => m.id === selectedItemId);
  const today = new Date().toISOString().split('T')[0];

  return (
    <Layout title="Issue Item" onBack={onBack} onHome={onHome}>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Issue Book/Movie to Member</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item Type <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="book"
                    checked={itemType === 'book'}
                    onChange={() => {
                      setItemType('book');
                      setSelectedItemId('');
                    }}
                    className="mr-2"
                  />
                  Book
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="movie"
                    checked={itemType === 'movie'}
                    onChange={() => {
                      setItemType('movie');
                      setSelectedItemId('');
                    }}
                    className="mr-2"
                  />
                  Movie
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {itemType === 'book' ? 'Book' : 'Movie'} Name <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select a {itemType}</option>
                {itemType === 'book'
                  ? books.map(book => (
                    <option key={book.id} value={book.id}>{book.name}</option>
                  ))
                  : movies.map(movie => (
                    <option key={movie.id} value={movie.id}>{movie.name}</option>
                  ))
                }
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {itemType === 'book' ? 'Author' : 'Director'} Name
              </label>
              <input
                type="text"
                value={
                  itemType === 'book'
                    ? (selectedItem as Book)?.author_name || ''
                    : (selectedItem as Movie)?.director_name || ''
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-50"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Membership ID <span className="text-red-500">*</span>
              </label>
              <select
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select membership</option>
                {memberships.map(m => (
                  <option key={m.id} value={m.membership_id}>
                    {m.membership_id} - {m.first_name} {m.last_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={issueDate}
                min={today}
                onChange={(e) => handleIssueDateChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Return Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => handleReturnDateChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Maximum 15 days from issue date</p>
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
                Confirm Issue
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
