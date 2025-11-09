import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import '../styles/Login.css';

const AdminSignup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      // Use admin-specific registration endpoint
      const response = await authAPI.adminRegister({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      const { user } = response.data;
      
      // Don't auto-login after signup - redirect to login page instead
      setSuccess(true);
      
      // Redirect to admin login page after 2 seconds
      setTimeout(() => {
        navigate('/admin/login');
      }, 2000);
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.error === 'IP_RESTRICTED') {
        setError('Access denied: Your IP address is not authorized to create admin accounts. Please contact the system administrator.');
      } else if (errorData?.errors && Array.isArray(errorData.errors)) {
        const errorMessages = errorData.errors.map(err => err.msg || err.message).join('. ');
        setError(errorMessages || 'Registration failed. Please try again.');
      } else {
        setError(errorData?.message || 'Registration failed. Please try again.');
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
        <h1>Admin Account Creation</h1>
        <p>Create administrator or staff account</p>
        <div style={{ 
          backgroundColor: '#2a2a2a', 
          padding: '15px', 
          borderRadius: '8px', 
          marginBottom: '20px',
          border: '1px solid #444'
        }}>
          <p style={{ fontSize: '14px', color: '#b3b3b3', margin: 0 }}>
            ⚠️ This page is IP-restricted. Only authorized IP addresses can create admin accounts.
          </p>
        </div>
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">Admin account created successfully! Redirecting to login page...</div>}
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password (min 6 characters)"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
          />
          <select name="role" value={formData.role} onChange={handleChange} required>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
          </select>
          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Admin Account'}
          </button>
        </form>
        <p className="login-footer">
          <Link to="/admin/login">Admin Login</Link>
          {' | '}
          <Link to="/login">Regular User Login</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminSignup;

