import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Info } from 'lucide-react';
import { apiService } from '../services/api';
import '../styles/CommissionModal.css';

interface CommissionTier {
  tierLevel: number;
  ratePercentage: number;
  fixedAmount?: number;
}

interface CommissionConfigModalProps {
  productId: string;
  productName: string;
  onClose: () => void;
  onSave: () => void;
}

const CommissionConfigModal: React.FC<CommissionConfigModalProps> = ({
  productId,
  productName,
  onClose,
  onSave
}) => {
  const [tiers, setTiers] = useState<CommissionTier[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commissionMethod, setCommissionMethod] = useState<'percent' | 'fixed'>('percent');

  useEffect(() => {
    fetchCommissionRates();
  }, [productId]);

  const fetchCommissionRates = async () => {
    setLoading(true);
    try {
      const response = await apiService.getCommissionRates(productId);
      if (response.success && response.data.length > 0) {
        const mappedTiers = response.data.map((rate: any) => ({
          tierLevel: rate.tierLevel,
          ratePercentage: parseFloat(rate.ratePercentage),
          fixedAmount: rate.fixedAmount ? parseFloat(rate.fixedAmount) : undefined
        }));
        
        // Ensure T0 always exists
        const hasT0 = mappedTiers.some((t: CommissionTier) => t.tierLevel === 0);
        if (!hasT0) {
          mappedTiers.unshift({ tierLevel: 0, ratePercentage: 5 });
        }
        
        // Sort by tier level
        mappedTiers.sort((a: CommissionTier, b: CommissionTier) => a.tierLevel - b.tierLevel);
        setTiers(mappedTiers);
      } else {
        // Initialize with T0 only as minimum
        setTiers([
          { tierLevel: 0, ratePercentage: 5 }
        ]);
      }
    } catch (err: any) {
      console.error('Failed to fetch commission rates:', err);
      // Initialize with T0 only as minimum
      setTiers([
        { tierLevel: 0, ratePercentage: 5 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const addTier = () => {
    // Auto-assign next sequential tier level
    const nextTierLevel = tiers.length;

    setTiers([...tiers, { tierLevel: nextTierLevel, ratePercentage: 0 }]);
    setError(null);
  };

  const removeTier = (index: number) => {
    const tierToRemove = tiers[index];
    
    // Prevent removing T0 (selling member tier)
    if (tierToRemove.tierLevel === 0) {
      setError('Cannot remove T0 (Selling Member). This tier is required.');
      return;
    }
    
    // Remove the tier and re-sequence all remaining tiers
    const updatedTiers = tiers
      .filter((_, i) => i !== index)
      .map((tier, newIndex) => ({
        ...tier,
        tierLevel: newIndex  // Re-assign sequential tier levels
      }));
    
    setTiers(updatedTiers);
    setError(null);
  };

  const updateTier = (index: number, field: keyof CommissionTier, value: number) => {
    const updatedTiers = [...tiers];
    updatedTiers[index] = { ...updatedTiers[index], [field]: value };
    setTiers(updatedTiers);
    setError(null);
  };

  const validateTiers = (): boolean => {
    // Check for invalid percentages
    for (const tier of tiers) {
      if (tier.ratePercentage < 0 || tier.ratePercentage > 100) {
        setError('Commission percentage must be between 0 and 100');
        return false;
      }
    }

    // Tiers are automatically sequential, so no need to check for duplicates or gaps

    return true;
  };

  const handleSave = async () => {
    if (!validateTiers()) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await apiService.upsertCommissionRates(productId, tiers);
      if (response.success) {
        onSave();
        onClose();
      } else {
        setError(response.error?.message || 'Failed to save commission configuration');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'An error occurred while saving');
    } finally {
      setSaving(false);
    }
  };

  const getTierLabel = (tierLevel: number): string => {
    if (tierLevel === 0) return 'T0 (Selling Member)';
    if (tierLevel === 1) return 'T1 (Immediate Parent)';
    return `T${tierLevel} (${tierLevel} levels up)`;
  };

  const totalCommission = tiers.reduce((sum, tier) => sum + tier.ratePercentage, 0);
  const totalFixedAmount = tiers.reduce((sum, tier) => sum + (tier.fixedAmount || 0), 0);

  return (
    <div className="modal-overlay" onClick={onClose} style={{ padding: '2rem' }}>
      <div 
        className="commission-modal" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="commission-modal-header">
          <div className="header-content">
            <h2>💰 Commission Configuration</h2>
            <p className="product-name">{productName}</p>
          </div>
          <button className="close-button" onClick={onClose} title="Close">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="commission-modal-body">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading commission rates...</p>
            </div>
          ) : (
            <>
              {/* Info Banner */}
              <div className="info-banner">
                <div className="info-icon">
                  <Info size={20} />
                </div>
                <div className="info-content">
                  <h4>Multi-Tier Commission System</h4>
                  <p>
                    Configure how commissions are distributed across member tiers. Tiers are <strong>sequential</strong> starting from <strong>T0</strong> (selling member), 
                    T1 (immediate parent), T2 (2 levels up), and so on.
                  </p>
                </div>
              </div>

              {/* Commission Method Toggle */}
              <div className="method-selector">
                <label className="method-label">Commission Method</label>
                <div className="method-toggle">
                  <button
                    type="button"
                    className={`method-option ${commissionMethod === 'percent' ? 'active' : ''}`}
                    onClick={() => setCommissionMethod('percent')}
                  >
                    <span className="option-icon">%</span>
                    <span className="option-text">Percentage</span>
                  </button>
                  <button
                    type="button"
                    className={`method-option ${commissionMethod === 'fixed' ? 'active' : ''}`}
                    onClick={() => setCommissionMethod('fixed')}
                  >
                    <span className="option-icon">RM</span>
                    <span className="option-text">Fixed Amount</span>
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="error-alert">
                  <span className="error-icon">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Tiers List */}
              <div className="tiers-container">
                {tiers.map((tier, index) => (
                  <div key={index} className={`tier-card ${tier.tierLevel === 0 ? 'tier-primary' : 'tier-secondary'}`}>
                    {/* Left: Tier Info */}
                    <div className="tier-header">
                      <div className="tier-badge">
                        <span className="tier-number">T{tier.tierLevel}</span>
                      </div>
                      <div className="tier-title">
                        <h4>{getTierLabel(tier.tierLevel)}</h4>
                        <p className="tier-desc">
                          {tier.tierLevel === 0 ? '💰 Direct sales commission' : `${tier.tierLevel === 1 ? 'Immediate parent' : `${tier.tierLevel} levels up`}`}
                        </p>
                      </div>
                    </div>

                    {/* Right: Input + Delete */}
                    <div className="tier-input-group">
                      {commissionMethod === 'percent' ? (
                        <div className="input-wrapper">
                          <label>Commission Rate</label>
                          <div className="input-with-unit">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              value={tier.ratePercentage}
                              onChange={(e) => updateTier(index, 'ratePercentage', parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                            />
                            <span className="input-unit">%</span>
                          </div>
                        </div>
                      ) : (
                        <div className="input-wrapper">
                          <label>Fixed Amount</label>
                          <div className="input-with-unit">
                            <span className="input-prefix">RM</span>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={tier.fixedAmount || ''}
                              onChange={(e) => updateTier(index, 'fixedAmount', parseFloat(e.target.value) || 0)}
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                      )}
                      {tier.tierLevel !== 0 && (
                        <button
                          className="delete-tier-btn"
                          onClick={() => removeTier(index)}
                          title="Remove tier"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Tier Button */}
              <button
                className="add-tier-btn"
                onClick={addTier}
              >
                <Plus size={20} />
                <span>Add Tier (T{tiers.length})</span>
              </button>

              {/* Summary Panel */}
              <div className="summary-panel">
                <div className="summary-item">
                  <span className="summary-label">Total Tiers</span>
                  <span className="summary-value">{tiers.length}</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-item">
                  <span className="summary-label">Total Commission</span>
                  {commissionMethod === 'percent' ? (
                    <span className={`summary-value ${totalCommission > 100 ? 'warning' : 'success'}`}>
                      {totalCommission.toFixed(2)}%
                      {totalCommission > 100 && <span className="warning-badge">⚠️ Exceeds 100%</span>}
                    </span>
                  ) : (
                    <span className="summary-value success">
                      RM {totalFixedAmount.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            </>

          )}
        </div>

        {/* Footer */}
        {!loading && (
          <div className="commission-modal-footer">
            <button className="btn-cancel" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button 
              className="btn-save" 
              onClick={handleSave}
              disabled={saving || tiers.length === 0}
            >
              {saving ? (
                <>
                  <div className="btn-spinner"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>💾</span>
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommissionConfigModal;
