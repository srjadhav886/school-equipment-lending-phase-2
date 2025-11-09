import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import UserForm from '../components/UserForm';
import '../styles/AdminUsers.css';

const AdminUsers = () => {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFormClose = () => {
    setShowForm(false);
    setError('');
    setSuccess('');
  };

  const handleFormSuccess = () => {
    setSuccess('User created successfully!');
    handleFormClose();
    // Optionally reload users list if we implement fetching all users
    setTimeout(() => {
      setSuccess('');
    }, 3000);
  };

  return (
    <div className="admin-users">
      <div className="admin-header">
        <h1>User Management</h1>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          + Create User Account
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="info-section">
        <div className="info-card">
          <h3>📝 Instructions</h3>
          <p>Use this page to create staff or admin accounts. Only administrators can access this feature.</p>
          <ul>
            <li>Students can only register through the public registration page</li>
            <li>Staff accounts can manage equipment requests</li>
            <li>Admin accounts have full access to all features</li>
          </ul>
        </div>
      </div>

      {showForm && (
        <UserForm
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
          onError={(err) => setError(err)}
        />
      )}
    </div>
  );
};

export default AdminUsers;

