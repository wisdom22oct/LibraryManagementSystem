import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reservationsAPI } from '../services/api';

const Dashboard = () => {
    const { user, isStudent } = useAuth();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const response = isStudent()
                ? await reservationsAPI.getUserHistory()
                : await reservationsAPI.getAll({ status: 'pending' });
            setReservations(response.data);
        } catch (error) {
            console.error('Error fetching reservations:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'badge-warning',
            approved: 'badge-info',
            borrowed: 'badge-success',
            returned: 'badge-success',
            rejected: 'badge-danger',
            overdue: 'badge-danger',
        };
        return badges[status] || 'badge-info';
    };

    return (
        <div className="container">
            <h2>Welcome, {user.full_name || user.username}</h2>
            <div className="dashboard-stats">
                <div className="stat-card">
                    <h4>Total Reservations</h4>
                    <div className="stat-value">{reservations.length}</div>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                    <h4>Active</h4>
                    <div className="stat-value">
                        {reservations.filter(r => ['pending', 'approved', 'borrowed'].includes(r.status)).length}
                    </div>
                </div>
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                    <h4>Returned</h4>
                    <div className="stat-value">
                        {reservations.filter(r => r.status === 'returned').length}
                    </div>
                </div>
            </div>

            <div className="card">
                <h3>{isStudent() ? 'My Reservations' : 'Pending Approvals'}</h3>
                {loading ? (
                    <div className="loading">Loading...</div>
                ) : reservations.length === 0 ? (
                    <p>No reservations found.</p>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Book ID</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Due Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservations.map((reservation) => (
                                <tr key={reservation.id}>
                                    <td>{reservation.id}</td>
                                    <td>{reservation.book_id}</td>
                                    <td>{new Date(reservation.reservation_date).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(reservation.status)}`}>
                                            {reservation.status}
                                        </span>
                                    </td>
                                    <td>
                                        {reservation.due_date
                                            ? new Date(reservation.due_date).toLocaleDateString()
                                            : 'N/A'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>

    );
};

export default Dashboard;
