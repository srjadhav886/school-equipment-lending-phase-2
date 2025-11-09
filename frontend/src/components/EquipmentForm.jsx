import { useState, useEffect, useRef } from 'react';
import { equipmentAPI } from '../services/api';
import '../styles/RequestModal.css';

const EquipmentForm = ({ equipment, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Sports',
    description: '',
    condition: 'Good',
    quantity: 1
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (equipment) {
      setFormData({
        name: equipment.name,
        category: equipment.category,
        description: equipment.description || '',
        condition: equipment.condition,
        quantity: equipment.quantity
      });
      if (equipment.image) {
        // Handle both relative and absolute URLs
        const imageUrl = equipment.image.startsWith('http') 
          ? equipment.image 
          : equipment.image.startsWith('/uploads')
          ? (import.meta.env.VITE_DOMAIN_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || (import.meta.env.MODE === 'development' ? 'http://localhost:5000' : window.location.origin)) + equipment.image
          : equipment.image;
        setImagePreview(imageUrl);
      }
    } else {
      // Reset form when adding new equipment
      setImage(null);
      setImagePreview(null);
    }
  }, [equipment]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }
      setImage(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Frontend validation
    if (!formData.name || !formData.name.trim()) {
      setError('Equipment name is required');
      return;
    }
    
    const quantity = Number(formData.quantity);
    if (isNaN(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
      setError('Please enter a valid quantity (minimum 1)');
      return;
    }
    
    setLoading(true);

    try {
      // Prepare data object with validation
      const quantity = Number(formData.quantity);
      const trimmedName = formData.name.trim();
      
      // Double-check required fields
      if (!trimmedName) {
        setError('Equipment name is required');
        setLoading(false);
        return;
      }
      
      if (!formData.category) {
        setError('Category is required');
        setLoading(false);
        return;
      }
      
      if (!formData.condition) {
        setError('Condition is required');
        setLoading(false);
        return;
      }

      const dataToSubmit = {
        name: trimmedName,
        category: formData.category,
        description: formData.description ? formData.description.trim() : '',
        condition: formData.condition,
        quantity: quantity
      };

      // Use FormData only if image is present, otherwise use JSON
      let submitData;
      if (image) {
        submitData = new FormData();
        // Append all fields with explicit values
        submitData.append('name', dataToSubmit.name);
        submitData.append('category', dataToSubmit.category);
        submitData.append('description', dataToSubmit.description);
        submitData.append('condition', dataToSubmit.condition);
        submitData.append('quantity', String(dataToSubmit.quantity));
        submitData.append('image', image);
      } else {
        // When updating without new image, use JSON
        // Don't send image field to preserve existing image
        submitData = dataToSubmit;
      }

      if (equipment) {
        await equipmentAPI.update(equipment._id, submitData);
      } else {
        await equipmentAPI.create(submitData);
      }
      onSuccess();
    } catch (err) {
      // Handle different error response formats
      let errorMessage = 'Failed to save equipment. Please try again.';
      
      if (err.response?.data) {
        const errorData = err.response.data;
        
        // Handle validation errors array (express-validator format)
        if (errorData.errors && Array.isArray(errorData.errors)) {
          const errorMessages = errorData.errors.map(err => {
            // Format: "field: message" for better clarity
            const field = err.path || err.param || '';
            const msg = err.msg || err.message || 'Validation error';
            return field ? `${field.charAt(0).toUpperCase() + field.slice(1)}: ${msg}` : msg;
          });
          errorMessage = errorMessages.join('. ');
        }
        // Handle single validation error message
        else if (errorData.message) {
          errorMessage = errorData.message;
        }
        // Handle error object with message property
        else if (errorData.error) {
          errorMessage = typeof errorData.error === 'string' 
            ? errorData.error 
            : errorData.error.message || 'Validation error occurred';
        }
      }
      
      setError(errorMessage);
      console.error('Equipment save error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{equipment ? 'Edit Equipment' : 'Add Equipment'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit} className="request-form">
            <div className="form-group">
              <label>Equipment Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange} required>
                <option value="Sports">Sports</option>
                <option value="Lab Equipment">Lab Equipment</option>
                <option value="Camera">Camera</option>
                <option value="Musical Instrument">Musical Instrument</option>
                <option value="Project Materials">Project Materials</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Condition</label>
              <select name="condition" value={formData.condition} onChange={handleChange} required>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                required
              />
            </div>
            <div className="form-group">
              <label>Equipment Image</label>
              <input
                ref={fileInputRef}
                type="file"
                name="image"
                accept="image/*"
                onChange={handleImageChange}
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  border: '1px solid #444', 
                  borderRadius: '4px',
                  backgroundColor: '#333',
                  color: 'white'
                }}
              />
              {imagePreview && (
                <div style={{ marginTop: '10px' }}>
                  <img 
                    src={imagePreview} 
                    alt="Equipment preview" 
                    style={{ 
                      maxWidth: '200px', 
                      maxHeight: '200px', 
                      borderRadius: '4px',
                      border: '1px solid #444'
                    }} 
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setImagePreview(null);
                      // Reset file input
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
                    }}
                    style={{
                      marginLeft: '10px',
                      padding: '5px 10px',
                      backgroundColor: '#e50914',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Saving...' : equipment ? 'Update Equipment' : 'Add Equipment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EquipmentForm;

