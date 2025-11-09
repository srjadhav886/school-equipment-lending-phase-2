import { useState, useEffect } from 'react';
import { requestsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/AdminRequests.css';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const response = await requestsAPI.getAll();
      setRequests(response.data.requests);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      await requestsAPI[action](id);
      loadRequests();
    } catch (error) {
      alert(`Failed to ${action} request`);
    }
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: 'status-badge status-pending',
      approved: 'status-badge status-approved',
      rejected: 'status-badge status-rejected',
      issued: 'status-badge status-issued',
      returned: 'status-badge status-returned'
    };
    return statusStyles[status] || 'status-badge';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getActionButtons = (request) => {
    const buttons = [];

    if (request.status === 'pending') {
      buttons.push(
        <button key="approve" className="btn-approve" onClick={() => handleAction(request._id, 'approve')}>
          Approve
        </button>,
        <button key="reject" className="btn-reject" onClick={() => handleAction(request._id, 'reject')}>
          Reject
        </button>
      );
    }

    if (request.status === 'approved') {
      buttons.push(
        <button key="issue" className="btn-issue" onClick={() => handleAction(request._id, 'issue')}>
          Issue
        </button>
      );
    }

    if (request.status === 'issued') {
      buttons.push(
        <button key="return" className="btn-return" onClick={() => handleAction(request._id, 'return')}>
          Mark Returned
        </button>
      );
    }

    return buttons;
  };

  if (loading) {
    return <div className="loading">Loading requests...</div>;
  }

  return (
    <div className="admin-requests">
      <h1>Manage Requests</h1>
      {requests.length === 0 ? (
        <div className="no-requests">
          <p>No requests found.</p>
        </div>
      ) : (
        <div className="requests-list">
          {requests.map(request => (
            <div key={request._id} className="request-card">
              <div className="request-header">
                <div>
                  <h3>{request.equipment.name}</h3>
                  <p className="request-meta">
                    Requested by {request.requestedBy.name} ({request.requestedBy.email})
                  </p>
                </div>
                <span className={getStatusBadge(request.status)}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                </span>
              </div>
              <div className="request-details">
                <div className="detail-row">
                  <span className="detail-label">Category:</span>
                  <span>{request.equipment.category}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Quantity:</span>
                  <span>{request.quantity}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Request Date:</span>
                  <span>{formatDate(request.requestDate)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Return Date:</span>
                  <span>{formatDate(request.returnDate)}</span>
                </div>
                {request.purpose && (
                  <div className="detail-row">
                    <span className="detail-label">Purpose:</span>
                    <span>{request.purpose}</span>
                  </div>
                )}
              </div>
              {getActionButtons(request).length > 0 && (
                <div className="request-actions">
                  {getActionButtons(request)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminRequests;

