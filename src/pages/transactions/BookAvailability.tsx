import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Book } from '../../types';

interface BookAvailabilityProps {
  onBack: () => void;
  onHome: () => void;
  onIssueBook: (book: Book) => void;
}

export const BookAvailability = ({ onBack, onHome, onIssueBook }: BookAvailabilityProps) => {
  const [bookName, setBookName] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState<string>('');

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    const { data } = await supabase
      .from('books')
      .select('*')
      .order('name');

    if (data) {
      setBooks(data as Book[]);
    }
  };

  const handleSearch = () => {
    setError('');
    setSearchResults([]);
    setSelectedBook('');

    if (!bookName && !authorName) {
      setError('Please select at least one search criteria');
      return;
    }

    let results = books;

    if (bookName) {
      results = results.filter(book => book.name === bookName);
    }

    if (authorName) {
      results = results.filter(book => book.author_name === authorName);
    }

    setSearchResults(results);
  };

  const handleIssueSelected = () => {
    if (!selectedBook) {
      setError('Please select a book to issue');
      return;
    }

    const book = searchResults.find(b => b.id === selectedBook);
    if (book && book.status === 'Available') {
      onIssueBook(book);
    }
  };

  const uniqueBookNames = Array.from(new Set(books.map(b => b.name))).sort();
  const uniqueAuthors = Array.from(new Set(books.map(b => b.author_name))).sort();

  return (
    <Layout title="Book Availability Check" onBack={onBack} onHome={onHome}>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Search Books</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Book Name
              </label>
              <select
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select book name</option>
                {uniqueBookNames.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author Name
              </label>
              <select
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select author name</option>
                {uniqueAuthors.map(author => (
                  <option key={author} value={author}>{author}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleSearch}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 mb-6"
          >
            Search
          </button>

          {searchResults.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Results</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Book Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Serial Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Available</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {searchResults.map((book) => (
                      <tr key={book.id}>
                        <td className="px-6 py-4">
                          {book.status === 'Available' && (
                            <input
                              type="radio"
                              name="selectedBook"
                              value={book.id}
                              checked={selectedBook === book.id}
                              onChange={(e) => setSelectedBook(e.target.value)}
                              className="h-4 w-4 text-blue-600"
                            />
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{book.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{book.author_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{book.serial_number}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            book.status === 'Available'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {book.status === 'Available' ? 'Y' : 'N'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {searchResults.some(b => b.status === 'Available') && (
                <button
                  onClick={handleIssueSelected}
                  className="mt-4 bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700"
                >
                  Issue Selected Book
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
