import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

interface Props {
  options: string[];
  onSave: (options: string[]) => void;
  onCancel: () => void;
}

export default function OptionsEditor({ options, onSave, onCancel }: Props) {
  const [editOptions, setEditOptions] = useState<string[]>(options.length > 0 ? options : ['']);

  const addOption = () => {
    setEditOptions([...editOptions, '']);
  };

  const updateOption = (index: number, value: string) => {
    const updated = [...editOptions];
    updated[index] = value;
    setEditOptions(updated);
  };

  const removeOption = (index: number) => {
    if (editOptions.length > 1) {
      setEditOptions(editOptions.filter((_, i) => i !== index));
    }
  };

  const handleSave = () => {
    const filtered = editOptions.filter(opt => opt.trim() !== '');
    if (filtered.length === 0) {
      alert('Please add at least one option');
      return;
    }
    onSave(filtered);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div 
        className="modal" 
        style={{ maxWidth: '500px' }} 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: '1.125rem' }}>Configure Options</h3>
          <button className="btn-icon" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
            Add options for dropdown, radio buttons, or toggle buttons field
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {editOptions.map((option, index) => (
              <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ 
                  fontSize: '0.875rem', 
                  fontWeight: '600', 
                  color: '#6b7280',
                  minWidth: '30px'
                }}>
                  {index + 1}.
                </span>
                <input
                  type="text"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  style={{ 
                    flex: 1, 
                    padding: '0.625rem', 
                    border: '1px solid #d1d5db', 
                    borderRadius: '6px',
                    fontSize: '0.875rem'
                  }}
                  autoFocus={index === editOptions.length - 1}
                />
                <button
                  className="btn-icon btn-danger-icon"
                  onClick={() => removeOption(index)}
                  disabled={editOptions.length === 1}
                  title="Remove option"
                  style={{ opacity: editOptions.length === 1 ? 0.5 : 1 }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <button
            className="btn-secondary"
            style={{ 
              width: '100%', 
              marginTop: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
            onClick={addOption}
          >
            <Plus size={16} />
            Add Option
          </button>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSave}>
            Save Options
          </button>
        </div>
      </div>
    </div>
  );
}
