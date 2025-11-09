import '../styles/EquipmentCard.css';

const EquipmentCard = ({ equipment, onRequestClick, showRequestButton = true }) => {
  const getStatusColor = () => {
    if (equipment.availability === 0) return 'status-red';
    if (equipment.availability < equipment.quantity / 2) return 'status-yellow';
    return 'status-green';
  };

  const getStatusText = () => {
    if (equipment.availability === 0) return 'Out of Stock';
    if (equipment.availability < equipment.quantity / 2) return 'Low Stock';
    return 'In Stock';
  };

  return (
    <div className="equipment-card">
      <div className="equipment-image">
        <div className="category-badge">{equipment.category}</div>
        {equipment.image ? (
          <img 
            src={
              equipment.image.startsWith('http') 
                ? equipment.image 
                : equipment.image.startsWith('/uploads')
                ? ((import.meta.env.VITE_DOMAIN_URL || import.meta.env.VITE_API_URL?.replace('/api', '') || (import.meta.env.MODE === 'development' ? 'http://localhost:5000' : window.location.origin)) + equipment.image)
                : equipment.image
            } 
            alt={equipment.name} 
            onError={(e) => {
              // Hide broken image and show placeholder instead
              e.target.style.display = 'none';
              const placeholder = e.target.parentElement?.querySelector('.placeholder-image');
              if (placeholder) {
                placeholder.style.display = 'flex';
              }
            }}
          />
        ) : (
          <div className="placeholder-image">
            <span>{equipment.name.charAt(0)}</span>
          </div>
        )}
      </div>
      <div className="equipment-info">
        <h3>{equipment.name}</h3>
        <p className="equipment-description">{equipment.description || 'No description available'}</p>
        <div className="equipment-details">
          <span className="detail-item">Condition: {equipment.condition}</span>
          <span className="detail-item">Total: {equipment.quantity}</span>
        </div>
        <div className="equipment-footer">
          <div className={`availability-status ${getStatusColor()}`}>
            <span className="status-dot"></span>
            <span className="status-text">{getStatusText()}</span>
            <span className="availability-count">({equipment.availability} available)</span>
          </div>
          {showRequestButton && (
            <button
              onClick={onRequestClick}
              disabled={equipment.availability === 0}
              className="request-btn"
            >
              Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EquipmentCard;

