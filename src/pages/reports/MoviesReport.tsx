import { useState, useEffect } from 'react';
import { Layout } from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { Movie } from '../../types';

interface MoviesReportProps {
    onBack: () => void;
    onHome: () => void;
}

export const MoviesReport = ({ onBack, onHome }: MoviesReportProps) => {
    const [movies, setMovies] = useState<Movie[]>([]);

    useEffect(() => {
        loadMovies();
    }, []);

    const loadMovies = async () => {
        const { data } = await supabase
            .from('movies')
            .select('*')
            .order('serial_number');

        if (data) {
            setMovies(data as Movie[]);
        }
    };

    return (
        <Layout title="Master List of Movies" onBack={onBack} onHome={onHome}>
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Movies Inventory</h2>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Serial No
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name of Movie
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Director Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Category
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Cost
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Procurement Date
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {movies.map((movie) => (
                                <tr key={movie.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {movie.serial_number}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{movie.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{movie.director_name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{movie.category}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${movie.status === 'Available'
                                                ? 'bg-green-100 text-green-800'
                                                : movie.status === 'Issued'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                            {movie.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        Rs. {movie.cost}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(movie.procurement_date).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {movies.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No movies found in the system
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};
