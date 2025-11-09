import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">Equipment Portal</span>
        </Link>
        
        {user && (
          <>
            <ul className="navbar-menu">
              <li>
                <Link to="/">Dashboard</Link>
              </li>
              {user.role === 'student' && (
                <li>
                  <Link to="/my-requests">My Requests</Link>
                </li>
              )}
              {user.role === 'admin' && (
                <>
                  <li>
                    <Link to="/admin/equipment">Manage Equipment</Link>
                  </li>
                  <li>
                    <Link to="/admin/users">Manage Users</Link>
                  </li>
                </>
              )}
              {(user.role === 'admin' || user.role === 'staff') && (
                <li>
                  <Link to="/admin/requests">Manage Requests</Link>
                </li>
              )}
            </ul>
            
            <div className="navbar-user">
              <span className="user-name">{user.name}</span>
              <span className="user-role">({user.role})</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

