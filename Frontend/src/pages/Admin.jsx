import React, { useState, useEffect } from 'react';
import { booksAPI } from '../services/api';

const Admin = () => {
    const [books, setBooks] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        author: '',
        category: '',
        condition: 'Good',
        quantity: 1,
        isbn: '',
        description: '',
        is_ebook: false
    });

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const response = await booksAPI.getAll({});
            setBooks(response.data);
        } catch (error) {
            console.error('Error fetching books:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingBook) {
                await booksAPI.update(editingBook.id, formData);
            } else {
                await booksAPI.create(formData);
            }
            setShowModal(false);
            setEditingBook(null);
            resetForm();
            fetchBooks();
        } catch (error) {
            alert(error.response?.data?.detail || 'Operation failed');
        }
    };

    const handleEdit = (book) => {
        setEditingBook(book);
        setFormData({
            name: book.name,
            author: book.author || '',
            category: book.category || '',
            condition: book.condition,
            quantity: book.quantity,
            isbn: book.isbn || '',
            description: book.description || '',
            is_ebook: book.is_ebook
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this book?')) {
            try {
                await booksAPI.delete(id);
                fetchBooks();
            } catch (error) {
                alert('Failed to delete book');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            author: '',
            category: '',
            condition: 'Good',
            quantity: 1,
            isbn: '',
            description: '',
            is_ebook: false
        });
    };

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Admin Panel - Book Management</h2>
                <button
                    className="btn btn-success"
                    onClick={() => {
                        setEditingBook(null);
                        resetForm();
                        setShowModal(true);
                    }}
                >
                    Add New Book
                </button>
            </div>

            <div className="card" style={{ marginTop: '2rem' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Author</th>
                            <th>Category</th>
                            <th>Quantity</th>
                            <th>Available</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map((book) => (
                            <tr key={book.id}>
                                <td>{book.id}</td>
                                <td>{book.name || 'N/A'}</td>
                                <td>{book.author || 'N/A'}</td>
                                <td>{book.category || 'N/A'}</td>
                                <td>{book.quantity}</td>
                                <td>{book.available_quantity}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleEdit(book)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            onClick={() => handleDelete(book.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Book Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Author</label>
                                <input
                                    type="text"
                                    name="author"
                                    value={formData.author}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>ISBN</label>
                                <input
                                    type="text"
                                    name="isbn"
                                    value={formData.isbn}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Condition</label>
                                <select name="condition" value={formData.condition} onChange={handleChange}>
                                    <option value="Excellent">Excellent</option>
                                    <option value="Good">Good</option>
                                    <option value="Fair">Fair</option>
                                    <option value="Poor">Poor</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="checkbox"
                                        name="is_ebook"
                                        checked={formData.is_ebook}
                                        onChange={handleChange}
                                    />
                                    Is E-Book
                                </label>
                            </div>
                            <button type="submit" className="btn btn-primary btn-full">
                                {editingBook ? 'Update Book' : 'Add Book'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;




