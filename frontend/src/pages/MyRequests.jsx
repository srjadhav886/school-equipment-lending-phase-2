import { useState, useEffect } from 'react';
import { requestsAPI } from '../services/api';
import '../styles/MyRequests.css';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <div className="loading">Loading your requests...</div>;
  }

  return (
    <div className="my-requests">
      <h1>My Requests</h1>
      {requests.length === 0 ? (
        <div className="no-requests">
          <p>You haven't made any requests yet.</p>
        </div>
      ) : (
        <div className="requests-list">
          {requests.map(request => (
            <div key={request._id} className="request-card">
              <div className="request-header">
                <h3>{request.equipment.name}</h3>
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
                {request.status === 'rejected' && request.approvedBy && (
                  <div className="detail-row">
                    <span className="detail-label">Rejected by:</span>
                    <span>{request.approvedBy.name}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyRequests;

