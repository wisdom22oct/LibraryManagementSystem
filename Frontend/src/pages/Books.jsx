import React, { useState, useEffect } from 'react';
import { booksAPI, reservationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Books = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [availableOnly, setAvailableOnly] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const { user, isStudent } = useAuth();

    useEffect(() => {
        fetchBooks();
        fetchCategories();
    }, [search, category, availableOnly]);

    const fetchBooks = async () => {
        try {
            const params = {};
            if (search) params.search = search;
            if (category) params.category = category;
            if (availableOnly) params.available_only = true;

            const response = await booksAPI.getAll(params);
            setBooks(response.data);
        } catch (error) {
            console.error('Error fetching books:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await booksAPI.getCategories();
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleReserve = async (bookId) => {
        try {
            await reservationsAPI.create({ book_id: bookId });
            setMessage({ type: 'success', text: 'Book reserved successfully!' });
            fetchBooks();
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to reserve book' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        }
    };

    return (
        <div className="container">
            <h2>Library Books</h2>

            {message.text && (
                <div className={message.type == 'success' ? 'success-message' : 'error-message'}>
                    {message.text}
                </div>
            )}

            <div className="filters">
                <input
                    type="text"
                    placeholder="Search books..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                        type="checkbox"
                        checked={availableOnly}
                        onChange={(e) => setAvailableOnly(e.target.checked)}
                    />
                    Available Only
                </label>
            </div>
            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div className="books-grid">
                    {books.map((book) => (
                        <div key={book.id} className="book-card">
                            <h3>{book.name}</h3>
                            <p><strong>Author:</strong> {book.author || 'Unknown'}</p>
                            <p><strong>Category:</strong> {book.category || 'Uncategorized'}</p>
                            <p><strong>Condition:</strong> {book.condition}</p>
                            <p><strong>ISBN:</strong> {book.isbn || 'N/A'}</p>

                            <span className={book.available_quantity > 0 ? 'badge-success' : 'badge-danger'}>
                                {book.available_quantity > 0
                                    ? `${book.available_quantity} Available`
                                    : 'Not Available'}
                            </span>

                            {book.is_ebook && <span className="badge badge-info">E-Book</span>}

                            {book.description && <p>{book.description}</p>}
                            {isStudent() && book.available_quantity > 0 && (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => handleReserve(book.id)}
                                    style={{ marginTop: '1rem', width: '100%' }}
                                >
                                    Reserve Book
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Books;
