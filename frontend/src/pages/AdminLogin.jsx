import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import '../styles/Login.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Use admin-specific login endpoint
      const response = await authAPI.adminLogin({
        email: formData.email,
        password: formData.password
      });
      
      const { token, user } = response.data;
      
      // Verify user is admin or staff
      if (user.role !== 'admin' && user.role !== 'staff') {
        setError('Access denied: This login is for admin/staff only.');
        return;
      }
      
      // Store token and user in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Force page reload to update AuthContext
      // This ensures the user state is properly initialized
      window.location.href = user.role === 'admin' ? '/admin/equipment' : '/admin/requests';
    } catch (err) {
      console.error('Admin login error:', err);
      const errorData = err.response?.data;
      
      if (errorData?.error === 'IP_RESTRICTED') {
        const ipDetails = errorData?.details || '';
        setError(`Access denied: Your IP address is not authorized. ${ipDetails} Please contact the system administrator or check your IP configuration.`);
      } else if (err.response?.status === 403) {
        setError(errorData?.message || 'Access denied: This login is restricted to admin and staff accounts only.');
      } else if (err.response?.status === 401) {
        setError('Invalid email or password. Please try again.');
      } else if (errorData?.errors && Array.isArray(errorData.errors)) {
        const errorMessages = errorData.errors.map(err => err.msg || err.message).join('. ');
        setError(errorMessages || 'Login failed. Please try again.');
      } else if (errorData?.message) {
        setError(errorData.message);
      } else if (err.message) {
        setError(`Login failed: ${err.message}. Please check your connection and try again.`);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '48px' }}>🔒</span>
        </div>
        <h1>Admin Login</h1>
        <p>Restricted access for administrators and staff</p>
        <div style={{ 
          backgroundColor: '#2a2a2a', 
          padding: '15px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: '1px solid #444'
        }}>
          <p style={{ fontSize: '14px', color: '#b3b3b3', margin: 0 }}>
            ⚠️ This page is IP-restricted. Only authorized IP addresses can access.
          </p>
        </div>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="email"
            name="email"
            placeholder="Admin Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In as Admin'}
          </button>
        </form>
        <p className="login-footer">
          <Link to="/login">Regular User Login</Link>
          {' | '}
          <Link to="/admin/register">Admin Signup</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;

