import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin, isStaff } = useAuth();

  return (
    <div className="navbar">
      <h1>📚 Digital Library</h1>
      {user && (
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/books">Books</Link>
          {isStaff() && <Link to="/reservations">Manage Reservations</Link>}
          {isAdmin() && <Link to="/admin">Admin Panel</Link>}
          <span style={{ color: '#ecf0f1' }}>
            {user.full_name || user.username} ({user.role})
          </span>
          <button onClick={logout}>Logout</button>
        </nav>
      )}
    </div>
  );
};

export default Navbar;
