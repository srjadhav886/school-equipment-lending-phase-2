import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { requestsAPI } from '../services/api';
import '../styles/RequestModal.css';

const RequestModal = ({ equipment, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    quantity: 1,
    requestDate: '',
    returnDate: '',
    purpose: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Prevent admin from creating requests
    if (user?.role === 'admin') {
      setError('Admins cannot request equipment. Please use the admin panel to manage equipment.');
      return;
    }
    
    // Validate dates
    if (formData.requestDate && formData.returnDate) {
      const requestDate = new Date(formData.requestDate);
      const returnDate = new Date(formData.returnDate);
      
      if (returnDate <= requestDate) {
        setError('Return date must be after request date');
        return;
      }
    }
    
    // Validate quantity
    const quantity = Number(formData.quantity);
    if (quantity < 1 || quantity > equipment.availability) {
      setError(`Quantity must be between 1 and ${equipment.availability}`);
      return;
    }
    
    setLoading(true);

    try {
      await requestsAPI.create({
        equipment: equipment._id,
        ...formData
      });
      onSuccess();
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        const errorMessages = errorData.errors.map(err => err.msg || err.message).join('. ');
        setError(errorMessages || 'Failed to create request. Please try again.');
      } else {
        setError(errorData?.message || 'Failed to create request. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Request Equipment</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="equipment-preview">
            <h3>{equipment.name}</h3>
            <p className="equipment-category">{equipment.category}</p>
          </div>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit} className="request-form">
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                max={equipment.availability}
                required
              />
              <span className="form-hint">Available: {equipment.availability}</span>
            </div>
            <div className="form-group">
              <label>Request Date</label>
              <input
                type="date"
                name="requestDate"
                value={formData.requestDate}
                onChange={handleChange}
                min={today}
                required
              />
            </div>
            <div className="form-group">
              <label>Return Date</label>
              <input
                type="date"
                name="returnDate"
                value={formData.returnDate}
                onChange={handleChange}
                min={formData.requestDate || today}
                required
              />
            </div>
            <div className="form-group">
              <label>Purpose</label>
              <textarea
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                placeholder="What will you use this equipment for?"
                rows="3"
              />
            </div>
            <div className="modal-footer">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestModal;

