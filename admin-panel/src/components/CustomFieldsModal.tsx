import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import OptionsEditor from './OptionsEditor';
import '../styles/AdminPages.css';

interface CustomField {
  name: string;
  label: string;
  type: string;
  required: boolean;
  placeholder?: string;
  options?: string[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

interface Props {
  productId: string;
  productName: string;
  existingFields: CustomField[];
  onClose: () => void;
  onSave: (fields: CustomField[]) => void;
}

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'number', label: 'Number' },
  { value: 'email', label: 'Email' },
  { value: 'tel', label: 'Phone Number' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Dropdown' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'radio', label: 'Radio Buttons' },
  { value: 'toggle', label: 'Toggle Buttons' }
];

export default function CustomFieldsModal({ productName, existingFields, onClose, onSave }: Props) {
  const [fields, setFields] = useState<CustomField[]>(existingFields.length > 0 ? existingFields : []);
  const [editingOptionsIndex, setEditingOptionsIndex] = useState<number | null>(null);

  const addField = () => {
    const newField: CustomField = {
      name: '',
      label: '',
      type: 'text',
      required: false,
      placeholder: ''
    };
    setFields([...fields, newField]);
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const updateField = (index: number, updates: Partial<CustomField>) => {
    const updated = [...fields];
    updated[index] = { ...updated[index], ...updates };
    setFields(updated);
  };

  const handleSave = () => {
    // Validate fields
    for (const field of fields) {
      if (!field.name || !field.label) {
        alert('Please fill in all field names and labels');
        return;
      }
      if ((field.type === 'select' || field.type === 'radio' || field.type === 'toggle') && (!field.options || field.options.length === 0)) {
        alert(`Please add options for field: ${field.label}`);
        return;
      }
    }

    onSave(fields);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '900px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Configure Product Requirements</h2>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              {productName}
            </p>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', padding: '0' }}>
          {fields.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 2rem', color: '#6b7280' }}>
              <p>No custom fields configured yet.</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Click "Add Field" to define customer input requirements
              </p>
            </div>
          ) : (
            <div className="table-container">
              <table className="data-table" style={{ fontSize: '0.875rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40px', padding: '0.5rem', textTransform: 'none' }}>#</th>
                    <th style={{ padding: '0.5rem', textTransform: 'none' }}>Field Name</th>
                    <th style={{ padding: '0.5rem', textTransform: 'none' }}>Label</th>
                    <th style={{ width: '150px', padding: '0.5rem', textTransform: 'none' }}>Type</th>
                    <th style={{ padding: '0.5rem', textTransform: 'none' }}>Placeholder</th>
                    <th style={{ width: '80px', padding: '0.5rem', textTransform: 'none' }}>Required</th>
                    <th style={{ width: '100px', padding: '0.5rem', textTransform: 'none' }}>Options</th>
                    <th style={{ width: '60px', padding: '0.5rem', textTransform: 'none' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => (
                    <tr key={index}>
                      <td style={{ textAlign: 'center', fontWeight: '600', color: '#6b7280', padding: '0.25rem' }}>
                        {index + 1}
                      </td>
                      <td style={{ padding: '0.25rem' }}>
                        <input
                          type="text"
                          placeholder="e.g., vehicle_registration"
                          value={field.name}
                          onChange={(e) => updateField(index, { name: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                          style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' }}
                        />
                      </td>
                      <td style={{ padding: '0.25rem' }}>
                        <input
                          type="text"
                          placeholder="Vehicle Registration Number"
                          value={field.label}
                          onChange={(e) => updateField(index, { label: e.target.value })}
                          style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' }}
                        />
                      </td>
                      <td style={{ padding: '0.25rem' }}>
                        <select
                          value={field.type}
                          onChange={(e) => updateField(index, { type: e.target.value })}
                          style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' }}
                        >
                          {FIELD_TYPES.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '0.25rem' }}>
                        <input
                          type="text"
                          placeholder="Enter value..."
                          value={field.placeholder || ''}
                          onChange={(e) => updateField(index, { placeholder: e.target.value })}
                          style={{ width: '100%', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.875rem' }}
                        />
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.25rem' }}>
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateField(index, { required: e.target.checked })}
                          style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                        />
                      </td>
                      <td style={{ textAlign: 'center', padding: '0.25rem' }}>
                        {(field.type === 'select' || field.type === 'radio' || field.type === 'toggle') ? (
                          <button
                            className="btn-small btn-secondary"
                            onClick={() => setEditingOptionsIndex(index)}
                            title="Configure options"
                          >
                            {field.options && field.options.length > 0 ? `${field.options.length} opts` : 'Set'}
                          </button>
                        ) : (
                          <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>N/A</span>
                        )}
                      </td>
                      <td style={{ padding: '0.25rem' }}>
                        <button
                          className="btn-icon btn-danger-icon"
                          onClick={() => removeField(index)}
                          title="Remove Field"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ padding: '1rem', borderTop: '1px solid #e5e7eb', background: '#f9fafb' }}>
            <button
              className="btn-primary"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '0.5rem',
                padding: '0.625rem 1.25rem',
                fontSize: '0.875rem',
                margin: '0 auto'
              }}
              onClick={addField}
            >
              <Plus size={16} />
              Add Field
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave}>
            Save Configuration
          </button>
        </div>
      </div>

      {/* Options Editor Modal */}
      {editingOptionsIndex !== null && (
        <OptionsEditor
          options={fields[editingOptionsIndex].options || []}
          onSave={(options) => {
            updateField(editingOptionsIndex, { options });
            setEditingOptionsIndex(null);
          }}
          onCancel={() => setEditingOptionsIndex(null)}
        />
      )}
    </div>
  );
}
