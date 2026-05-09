import React, { useState, useEffect } from 'react';
import { reservationsAPI } from '../services/api';

const Reservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchReservations();
    }, [statusFilter]);

    const fetchReservations = async () => {
        try {
            const params = statusFilter ? { status: statusFilter } : {};
            const response = await reservationsAPI.getAll(params);
            setReservations(response.data);
        } catch (error) {
            console.error('Error fetching reservations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await reservationsAPI.approve(id);
            fetchReservations();
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to approve');
        }
    };

    const handleReject = async (id) => {
        const notes = prompt('Rejection reason (optional):');
        try {
            await reservationsAPI.reject(id, notes);
            fetchReservations();
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to reject');
        }
    };

    const handleMarkBorrowed = async (id) => {
        try {
            await reservationsAPI.markBorrowed(id);
            fetchReservations();
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to mark borrowed');
        }
    };
    const handleReturn = async (id) => {
        try {
            await reservationsAPI.returnBook(id)
            fetchReservations()
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to process return')
        }
    }

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'badge-warning',
            approved: 'badge-info',
            borrowed: 'badge-success',
            returned: 'badge-success',
            rejected: 'badge-danger',
            overdue: 'badge-danger'
        };
        return badges[status] || 'badge-info';
    }

    return (
        <div className="container">
            <h2>Manage Reservations</h2>

            <div className="filters">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="borrowed">Borrowed</option>
                    <option value="returned">Returned</option>
                    <option value="rejected">Rejected</option>
                    <option value="overdue">Overdue</option>
                </select>
            </div>

            {loading ? (
                <div className="loading">Loading...</div>
            ) : (
                <div className="card">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>User ID</th>
                                <th>Book ID</th>
                                <th>Date</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservations.map((reservation) => (
                                <tr key={reservation.id}>
                                    <td>{reservation.id}</td>
                                    <td>{reservation.user_id}</td>
                                    <td>{reservation.book_id}</td>
                                    <td>{new Date(reservation.reservation_date).toLocaleDateString()}</td>
                                    <td>
                                        {reservation.due_date
                                            ? new Date(reservation.due_date).toLocaleDateString()
                                            : 'N/A'}
                                    </td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(reservation.status)}`}>
                                            {reservation.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            {reservation.status === 'pending' && (
                                                <>
                                                    <button
                                                        className="btn btn-success"
                                                        onClick={() => handleApprove(reservation.id)}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        className="btn btn-danger"
                                                        onClick={() => handleReject(reservation.id)}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {reservation.status === 'approved' && (
                                                <button
                                                    className="btn btn-primary"
                                                    onClick={() => handleMarkBorrowed(reservation.id)}
                                                >
                                                    Mark Borrowed
                                                </button>
                                            )}
                                            {(reservation.status === 'borrowed' || reservation.status === 'overdue') && (
                                                <button
                                                    className="btn btn-warning"
                                                    onClick={() => handleReturn(reservation.id)}
                                                >
                                                    Mark Returned
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Reservations;
