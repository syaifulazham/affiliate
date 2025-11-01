import React, { useState } from 'react';
import { usePrincipals, PrincipalFormData } from '../hooks/usePrincipals';
import '../styles/AdminPages.css';

const PrincipalsPage: React.FC = () => {
  const { principals, loading, error, createPrincipal, updatePrincipal, deletePrincipal } = usePrincipals();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PrincipalFormData>({
    name: '',
    code: '',
    email: '',
    phone: '',
    address: '',
    contactPerson: '',
    isActive: true,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      email: '',
      phone: '',
      address: '',
      contactPerson: '',
      isActive: true,
    });
    setEditingId(null);
    setShowModal(false);
  };

  const handleEdit = (principal: any) => {
    setFormData({
      name: principal.name,
      code: principal.code,
      email: principal.email || '',
      phone: principal.phone || '',
      address: principal.address || '',
      contactPerson: principal.contactPerson || '',
      isActive: principal.isActive,
    });
    setEditingId(principal.id);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = editingId
      ? await updatePrincipal(editingId, formData)
      : await createPrincipal(formData);

    if (result.success) {
      alert(`Principal ${editingId ? 'updated' : 'created'} successfully!`);
      resetForm();
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      const result = await deletePrincipal(id);
      if (result.success) {
        alert('Principal deleted successfully!');
      } else {
        alert(`Error: ${result.error}`);
      }
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Principals Management</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Principal
        </button>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {loading && <div className="loading">Loading principals...</div>}

      {!loading && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Contact Person</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {principals.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>
                    No principals found. Create your first principal!
                  </td>
                </tr>
              ) : (
                principals.map((principal) => (
                  <tr key={principal.id}>
                    <td className="font-semibold">{principal.name}</td>
                    <td><span className="badge badge-blue">{principal.code}</span></td>
                    <td>{principal.email || '-'}</td>
                    <td>{principal.phone || '-'}</td>
                    <td>{principal.contactPerson || '-'}</td>
                    <td className="text-center">{principal._count?.products || 0}</td>
                    <td>
                      <span className={`badge ${principal.isActive ? 'badge-green' : 'badge-gray'}`}>
                        {principal.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-small btn-secondary"
                          onClick={() => handleEdit(principal)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-small btn-danger"
                          onClick={() => handleDelete(principal.id, principal.name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Principal' : 'Add New Principal'}</h2>
              <button className="close-btn" onClick={resetForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+60123456789"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    value={formData.isActive ? 'ACTIVE' : 'INACTIVE'}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'ACTIVE' })}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : editingId ? 'Update Principal' : 'Create Principal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrincipalsPage;
