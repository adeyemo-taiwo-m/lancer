

const DynamicFormCard = ({schema, onSubmit, onCancel}) => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  const initValues = () => {
    const values = {};
    schema.fields.forEach(field => {
      if (field.prefill !== undefined && field.prefill !== null) {
        values[field.field_id] = field.prefill;
      } else {
        // Set type-appropriate defaults
        switch (field.type) {
          case 'multi_select': values[field.field_id] = []; break;
          case 'boolean': values[field.field_id] = false; break;
          case 'number': values[field.field_id] = ''; break;
          default: values[field.field_id] = '';
        }
      }
    });
    return values;
  };
  
  const [values, setValues] = useState(initValues);
  const updateField = (fieldId, value) => {
    setValues(prev => ({ ...prev, [fieldId]: value }));
    // Clear error on change
    if (errors[fieldId]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const markTouched = (fieldId) => {
    setTouched(prev => ({ ...prev, [fieldId]: true }));
  };

  const validate = () => {
    const newErrors = {};
    schema.fields.forEach(field => {
      if (field.required) {
        const val = values[field.field_id];
        if (val === '' || val === null || val === undefined) {
          newErrors[field.field_id] = `${field.label} is required`;
        }
        if (field.type === 'multi_select' && Array.isArray(val) && val.length === 0) {
          newErrors[field.field_id] = `Select at least one option for ${field.label}`;
        }
      }
      if (field.type === 'number' && values[field.field_id] !== '') {
        const num = Number(values[field.field_id]);
        if (isNaN(num)) {
          newErrors[field.field_id] = `${field.label} must be a number`;
        } else {
          if (field.min !== undefined && num < field.min) {
            newErrors[field.field_id] = `${field.label} must be at least ${field.min}`;
          }
          if (field.max !== undefined && num > field.max) {
            newErrors[field.field_id] = `${field.label} must be at most ${field.max}`;
          }
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    // Mark all as touched
    const allTouched = {};
    schema.fields.forEach(f => { allTouched[f.field_id] = true; });
    setTouched(allTouched);

    if (validate()) {
      // Coerce number fields to actual numbers
      const coerced = { ...values };
      schema.fields.forEach(field => {
        if (field.type === 'number' && coerced[field.field_id] !== '') {
          coerced[field.field_id] = Number(coerced[field.field_id]);
        }
      });
      onSubmit(coerced);
    }
  };

  const handleClear = () => {
    setValues(initValues());
    setErrors({});
    setTouched({});
  };


  const renderField = (field) => {
    const value = values[field.field_id];
    const error = touched[field.field_id] && errors[field.field_id];

    const baseInputStyle = {
      width: '100%',
      padding: '8px 12px',
      border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`,
      borderRadius: '6px',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s',
    };

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value}
            onChange={e => updateField(field.field_id, e.target.value)}
            onBlur={() => markTouched(field.field_id)}
            placeholder={field.placeholder || ''}
            style={baseInputStyle}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={e => updateField(field.field_id, e.target.value)}
            onBlur={() => markTouched(field.field_id)}
            placeholder={field.placeholder || ''}
            rows={3}
            style={{ ...baseInputStyle, resize: 'vertical', minHeight: '80px' }}
          />
        );

      case 'single_select':
        return (
          <select
            value={value}
            onChange={e => updateField(field.field_id, e.target.value)}
            onBlur={() => markTouched(field.field_id)}
            style={{ ...baseInputStyle, cursor: 'pointer' }}
          >
            <option value="">Select...</option>
            {(field.options || []).map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        );

      case 'multi_select':
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(field.options || []).map(opt => {
              const isChecked = Array.isArray(value) && value.includes(opt);
              return (
                <label
                  key={opt}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    border: `1px solid ${isChecked ? '#3b82f6' : '#d1d5db'}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    backgroundColor: isChecked ? '#eff6ff' : '#fff',
                    fontSize: '13px',
                    transition: 'all 0.2s',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {
                      const next = isChecked
                        ? value.filter(v => v !== opt)
                        : [...(value || []), opt];
                      updateField(field.field_id, next);
                      markTouched(field.field_id);
                    }}
                    style={{ display: 'none' }}
                  />
                  <span style={{
                    width: '16px', height: '16px',
                    border: `2px solid ${isChecked ? '#3b82f6' : '#9ca3af'}`,
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isChecked ? '#3b82f6' : '#fff',
                    flexShrink: 0,
                  }}>
                    {isChecked && <Check size={10} color="#fff" />}
                  </span>
                  {opt}
                </label>
              );
            })}
          </div>
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={e => updateField(field.field_id, e.target.value)}
            onBlur={() => markTouched(field.field_id)}
            min={field.min}
            max={field.max}
            placeholder={field.placeholder || ''}
            style={baseInputStyle}
          />
        );

      case 'boolean':
        return (
          <label style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            cursor: 'pointer',
          }}>
            <div
              onClick={() => {
                updateField(field.field_id, !value);
                markTouched(field.field_id);
              }}
              style={{
                width: '44px', height: '24px',
                borderRadius: '12px',
                backgroundColor: value ? '#3b82f6' : '#d1d5db',
                position: 'relative',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
              }}
            >
              <div style={{
                width: '20px', height: '20px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                position: 'absolute',
                top: '2px',
                left: value ? '22px' : '2px',
                transition: 'left 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </div>
            <span style={{ fontSize: '14px', color: '#374151' }}>
              {value ? 'Yes' : 'No'}
            </span>
          </label>
        );

      default:
        return <p style={{ color: '#ef4444' }}>Unsupported field type: {field.type}</p>;
    }
  };


  return (
    <div style={{
      margin: '12px 0',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      backgroundColor: '#f9fafb',
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: '#fff',
      }}>
        <h4 style={{
          margin: 0, fontSize: '16px', fontWeight: 600,
          color: '#111827',
        }}>{schema.title}</h4>
        {schema.description && (
          <p style={{
            margin: '4px 0 0', fontSize: '13px', color: '#6b7280',
          }}>{schema.description}</p>
        )}
      </div>

      {/* Fields */}
      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {schema.fields.map(field => (
          <div key={field.field_id}>
            <label style={{
              display: 'block', marginBottom: '6px',
              fontSize: '13px', fontWeight: 500, color: '#374151',
            }}>
              {field.label}
              {field.required && <span style={{ color: '#ef4444', marginLeft: '2px' }}>*</span>}
            </label>
            {renderField(field)}
            {touched[field.field_id] && errors[field.field_id] && (
              <p style={{
                margin: '4px 0 0', fontSize: '12px', color: '#ef4444',
                display: 'flex', alignItems: 'center', gap: '4px',
              }}>
                <AlertCircle size={12} />
                {errors[field.field_id]}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid #e5e7eb',
        display: 'flex', justifyContent: 'flex-end', gap: '8px',
        backgroundColor: '#fff',
      }}>
        <button
          onClick={handleClear}
          style={{
            padding: '8px 16px', border: '1px solid #d1d5db',
            borderRadius: '6px', fontSize: '13px',
            color: '#6b7280', cursor: 'pointer', backgroundColor: '#fff',
          }}
        >
          Clear All
        </button>
        <button
          onClick={onCancel}
          style={{
            padding: '8px 16px', border: '1px solid #d1d5db',
            borderRadius: '6px', fontSize: '13px',
            color: '#374151', cursor: 'pointer', backgroundColor: '#fff',
          }}
        >
          {schema.cancel_label || 'Cancel'}
        </button>
        <button
          onClick={handleSubmit}
          style={{
            padding: '8px 16px', border: 'none',
            borderRadius: '6px', fontSize: '13px',
            color: '#fff', cursor: 'pointer',
            backgroundColor: '#3b82f6',
            fontWeight: 500,
          }}
        >
          {schema.submit_label || 'Submit'}
        </button>
      </div>
    </div>
  );
}

export default DynamicFormCard