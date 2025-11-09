import { useState, useEffect } from 'react';
import { equipmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EquipmentCard from '../components/EquipmentCard';
import RequestModal from '../components/RequestModal';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [filteredEquipment, setFilteredEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const categories = ['Sports', 'Lab Equipment', 'Camera', 'Musical Instrument', 'Project Materials', 'Other'];

  useEffect(() => {
    loadEquipment();
  }, []);

  useEffect(() => {
    filterEquipment();
  }, [equipment, searchTerm, selectedCategory, showAvailableOnly]);

  const loadEquipment = async () => {
    try {
      const response = await equipmentAPI.getAll();
      setEquipment(response.data.equipment);
      setFilteredEquipment(response.data.equipment);
    } catch (error) {
      console.error('Error loading equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEquipment = () => {
    let filtered = [...equipment];

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    if (showAvailableOnly) {
      filtered = filtered.filter(item => item.availability > 0);
    }

    setFilteredEquipment(filtered);
  };

  const handleRequestClick = (item) => {
    // Prevent admin from opening request modal
    if (user?.role === 'admin') {
      return;
    }
    setSelectedEquipment(item);
    setShowRequestModal(true);
  };

  const handleRequestClose = () => {
    setShowRequestModal(false);
    setSelectedEquipment(null);
  };

  if (loading) {
    return <div className="loading">Loading equipment...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Available Equipment</h1>
        <div className="dashboard-filters">
          <input
            type="text"
            placeholder="Search equipment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showAvailableOnly}
              onChange={(e) => setShowAvailableOnly(e.target.checked)}
            />
            Available Only
          </label>
        </div>
      </div>

      {filteredEquipment.length === 0 ? (
        <div className="no-results">
          <p>No equipment found matching your criteria.</p>
        </div>
      ) : (
        <div className="equipment-grid">
          {filteredEquipment.map(item => (
            <EquipmentCard
              key={item._id}
              equipment={item}
              onRequestClick={() => handleRequestClick(item)}
              showRequestButton={user?.role !== 'admin'}
            />
          ))}
        </div>
      )}

      {showRequestModal && selectedEquipment && (
        <RequestModal
          equipment={selectedEquipment}
          onClose={handleRequestClose}
          onSuccess={() => {
            handleRequestClose();
            loadEquipment();
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;

