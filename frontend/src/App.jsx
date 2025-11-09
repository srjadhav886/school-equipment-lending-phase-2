import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import AdminSignup from './pages/AdminSignup';
import Dashboard from './pages/Dashboard';
import MyRequests from './pages/MyRequests';
import AdminEquipment from './pages/AdminEquipment';
import AdminRequests from './pages/AdminRequests';
import AdminUsers from './pages/AdminUsers';
import Navbar from './components/Navbar';
import PrivateRoute from './utils/PrivateRoute';
import './App.css';

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
      <Route 
        path="/admin/login" 
        element={
          !user ? (
            <AdminLogin />
          ) : (
            user.role === 'admin' ? (
              <Navigate to="/admin/equipment" />
            ) : user.role === 'staff' ? (
              <Navigate to="/admin/requests" />
            ) : (
              <Navigate to="/" />
            )
          )
        } 
      />
      <Route 
        path="/admin/register" 
        element={!user ? <AdminSignup /> : <Navigate to="/admin/login" />} 
      />
      
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/my-requests"
        element={
          <PrivateRoute allowedRoles={['student']}>
            <MyRequests />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/equipment"
        element={
          <PrivateRoute allowedRoles={['admin']}>
            <AdminEquipment />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <PrivateRoute allowedRoles={['admin', 'staff']}>
            <AdminRequests />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <PrivateRoute allowedRoles={['admin']}>
            <AdminUsers />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="App-content">
            <AppRoutes />
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
