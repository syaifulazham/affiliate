import React, { useState } from 'react';
import { Edit2, Trash2, Settings, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useProducts, ProductFormData } from '../hooks/useProducts';
import { usePrincipals } from '../hooks/usePrincipals';
import { useToast } from '../components/Toast';
import CommissionConfigModal from '../components/CommissionConfigModal';
import CustomFieldsModal from '../components/CustomFieldsModal';
import { apiService } from '../services/api';
import '../styles/AdminPages.css';

const ProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { products, loading, error, filters, updateFilters, createProduct, updateProduct, deleteProduct, fetchProducts } = useProducts();
  const { principals } = usePrincipals();
  const [showModal, setShowModal] = useState(false);
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [showCustomFieldsModal, setShowCustomFieldsModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    principalId: '',
    name: '',
    code: '',
    category: 'LIFE_INSURANCE',
    description: '',
    baseCommissionRate: 0,
    minCommissionRate: 0,
    maxCommissionRate: 0,
    status: 'ACTIVE',
  });

  const categories = [
    { value: 'LIFE_INSURANCE', label: 'Life Insurance' },
    { value: 'MEDICAL_INSURANCE', label: 'Medical Insurance' },
    { value: 'MOTOR_INSURANCE', label: 'Motor Insurance' },
    { value: 'TRAVEL_INSURANCE', label: 'Travel Insurance' },
    { value: 'FIRE_INSURANCE', label: 'Fire Insurance' },
    { value: 'HOME_INSURANCE', label: 'Home Insurance' },
    { value: 'PERSONAL_ACCIDENT', label: 'Personal Accident' },
    { value: 'INVESTMENT_LINKED', label: 'Investment Linked' },
  ];

  const resetForm = () => {
    setFormData({
      principalId: '',
      name: '',
      code: '',
      category: 'LIFE_INSURANCE',
      description: '',
      baseCommissionRate: 0,
      minCommissionRate: 0,
      maxCommissionRate: 0,
      status: 'ACTIVE',
    });
    setEditingId(null);
    setShowModal(false);
  };

  const handleEdit = (product: any) => {
    setFormData({
      principalId: product.principalId,
      name: product.name,
      code: product.code,
      category: product.category,
      description: product.description || '',
      baseCommissionRate: product.baseCommissionRate || 0,
      minCommissionRate: product.minCommissionRate || 0,
      maxCommissionRate: product.maxCommissionRate || 0,
      status: product.status,
    });
    setEditingId(product.id);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = editingId
      ? await updateProduct(editingId, formData)
      : await createProduct(formData);

    if (result.success) {
      toast.success(`Product ${editingId ? 'updated' : 'created'} successfully!`);
      resetForm();
    } else {
      toast.error(`Error: ${result.error}`);
    }
  };

  const confirmDelete = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    const result = await deleteProduct(deleteConfirm.id);
    if (result.success) {
      toast.success('Product deleted successfully!');
      setDeleteConfirm(null);
    } else {
      toast.error(`Error: ${result.error}`);
    }
  };

  const handleConfigureCommission = (product: any) => {
    setSelectedProduct(product);
    setShowCommissionModal(true);
  };

  const handleConfigureCustomFields = (product: any) => {
    setSelectedProduct(product);
    setShowCustomFieldsModal(true);
  };

  const handleSaveCustomFields = async (fields: any[]) => {
    try {
      await apiService.updateProductCustomFields(selectedProduct.id, fields);
      toast.success('Product requirements updated successfully');
      setShowCustomFieldsModal(false);
      fetchProducts();
    } catch (error) {
      toast.error('Failed to update product requirements');
      console.error('Error updating custom fields:', error);
    }
  };

  const handleCommissionSaved = () => {
    fetchProducts();
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Products Management</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Add Product
        </button>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {/* Filters */}
      <div className="filters-bar">
        <select
          value={filters.principalId || ''}
          onChange={(e) => updateFilters({ ...filters, principalId: e.target.value || undefined })}
          className="filter-select"
        >
          <option value="">All Principals</option>
          {principals.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={filters.category || ''}
          onChange={(e) => updateFilters({ ...filters, category: e.target.value || undefined })}
          className="filter-select"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <select
          value={filters.status || ''}
          onChange={(e) => updateFilters({ ...filters, status: e.target.value || undefined })}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        {(filters.principalId || filters.category || filters.status) && (
          <button
            className="btn-secondary btn-small"
            onClick={() => updateFilters({})}
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading && <div className="loading">Loading products...</div>}

      {!loading && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Principal</th>
                <th>Category</th>
                <th style={{ width: '180px' }}>Commission</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                    No products found. Create your first product!
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        <div className="font-semibold">{product.name}</div>
                        <div className="product-code-note">{product.code}</div>
                      </div>
                    </td>
                    <td>{product.principal?.name}</td>
                    <td>
                      <span className="badge badge-purple">
                        {categories.find(c => c.value === product.category)?.label || product.category}
                      </span>
                    </td>
                    <td className="commission-tiers-cell">
                      {product.commissionRates && product.commissionRates.length > 0 ? (
                        <span 
                          className="commission-chain clickable"
                          onClick={() => navigate(`/simulation/${product.id}`)}
                          title="Click to simulate commission returns"
                        >
                          {product.commissionRates
                            .sort((a: any, b: any) => a.tierLevel - b.tierLevel)
                            .map((rate: any) => `${parseFloat(rate.ratePercentage).toFixed(1)}%`)
                            .join(' → ')}
                        </span>
                      ) : (
                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>Not configured</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${product.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-icon"
                          style={{ background: '#dbeafe', color: '#2563eb' }}
                          onClick={() => handleConfigureCommission(product)}
                          title="Configure Commission Tiers"
                        >
                          <DollarSign size={16} />
                        </button>
                        <button
                          className="btn-icon"
                          style={{ background: '#e0e7ff', color: '#6366f1' }}
                          onClick={() => handleConfigureCustomFields(product)}
                          title="Configure Product Requirements"
                        >
                          <Settings size={16} />
                        </button>
                        <button
                          className="btn-icon btn-icon-edit"
                          onClick={() => handleEdit(product)}
                          title="Edit product"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon btn-icon-delete"
                          onClick={() => confirmDelete(product.id, product.name)}
                          title="Delete product"
                        >
                          <Trash2 size={16} />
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
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="close-btn" onClick={resetForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Principal *</label>
                  <select
                    value={formData.principalId}
                    onChange={(e) => setFormData({ ...formData, principalId: e.target.value })}
                    required
                  >
                    <option value="">Select Principal</option>
                    {principals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Product Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Enter product description..."
                  />
                </div>

                <div className="form-group">
                  <label>Base Commission Rate (%) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.baseCommissionRate}
                    onChange={(e) => setFormData({ ...formData, baseCommissionRate: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Min Commission Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.minCommissionRate}
                    onChange={(e) => setFormData({ ...formData, minCommissionRate: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group">
                  <label>Max Commission Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.maxCommissionRate}
                    onChange={(e) => setFormData({ ...formData, maxCommissionRate: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div className="form-group full-width">
                  <div className="info-message" style={{ 
                    background: '#f0f9ff', 
                    border: '1px solid #0891b2', 
                    borderRadius: '8px', 
                    padding: '1rem',
                    fontSize: '0.9rem',
                    color: '#0c4a6e'
                  }}>
                    💡 <strong>Tip:</strong> After creating the product, use the "Commission" button to configure multi-tier commission rates.
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Commission Configuration Modal */}
      {showCommissionModal && selectedProduct && (
        <CommissionConfigModal
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          onClose={() => {
            setShowCommissionModal(false);
            setSelectedProduct(null);
          }}
          onSave={handleCommissionSaved}
        />
      )}

      {/* Custom Fields Configuration Modal */}
      {showCustomFieldsModal && selectedProduct && (
        <CustomFieldsModal
          productId={selectedProduct.id}
          productName={selectedProduct.name}
          existingFields={selectedProduct.customFields || []}
          onClose={() => {
            setShowCustomFieldsModal(false);
            setSelectedProduct(null);
          }}
          onSave={handleSaveCustomFields}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirm Delete</h2>
              <button className="close-btn" onClick={() => setDeleteConfirm(null)}>×</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete <strong>"{deleteConfirm.name}"</strong>?</p>
              <p style={{ color: '#ef4444', marginTop: '1rem' }}>This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
