import { useState, useEffect } from 'react';
import { equipmentAPI } from '../services/api';
import EquipmentForm from '../components/EquipmentForm';
import '../styles/AdminEquipment.css';

const AdminEquipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      const response = await equipmentAPI.getAll();
      setEquipment(response.data.equipment);
    } catch (error) {
      console.error('Error loading equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this equipment?')) {
      return;
    }

    try {
      await equipmentAPI.delete(id);
      loadEquipment();
    } catch (error) {
      alert('Failed to delete equipment');
    }
  };

  const handleEdit = (item) => {
    setEditingEquipment(item);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingEquipment(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadEquipment();
  };

  if (loading) {
    return <div className="loading">Loading equipment...</div>;
  }

  return (
    <div className="admin-equipment">
      <div className="admin-header">
        <h1>Equipment Management</h1>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          + Add Equipment
        </button>
      </div>

      {equipment.length === 0 ? (
        <div className="no-results">
          <p>No equipment in the system. Add your first item!</p>
        </div>
      ) : (
        <div className="equipment-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Condition</th>
                <th>Quantity</th>
                <th>Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map(item => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.condition}</td>
                  <td>{item.quantity}</td>
                  <td className={item.availability === 0 ? 'status-red' : ''}>
                    {item.availability}
                  </td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(item)}>
                      Edit
                    </button>
                    <button className="btn-delete" onClick={() => handleDelete(item._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <EquipmentForm
          equipment={editingEquipment}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default AdminEquipment;

