import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const RequirementsPage = () => {
  const [specs, setSpecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [validationResults, setValidationResults] = useState(null);

  useEffect(() => {
    fetchSpecs();
  }, []);

  const fetchSpecs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/specs', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setSpecs(response.data);
    } catch (error) {
      console.error('Failed to fetch specs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async () => {
    try {
      const response = await axios.post('http://localhost:3000/api/specs/validate');
      setValidationResults(response.data);
    } catch (error) {
      console.error('Validation failed:', error);
      alert('Validation request failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return '#4CAF50';
      case 'Verified': return '#2196F3';
      case 'Review': return '#FF9800';
      case 'New': return '#9E9E9E';
      case 'Deprecated': return '#F44336';
      default: return '#333';
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading requirements...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>OpenSpec Requirements Management</h1>
        <div>
            <Link to="/" style={{ marginRight: '20px', textDecoration: 'none', color: '#2196F3' }}>Back to Home</Link>
            <button 
            onClick={handleValidate}
            style={{ 
                padding: '10px 20px', 
                background: '#673AB7', 
                color: 'white', 
                border: 'none', 
                borderRadius: '5px',
                cursor: 'pointer'
            }}
            >
            Run Validation
            </button>
        </div>
      </div>

      {validationResults && (
        <div style={{ marginBottom: '30px', padding: '15px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '5px', position: 'relative' }}>
          <button 
            onClick={() => setValidationResults(null)}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'transparent',
              border: 'none',
              fontSize: '1.2rem',
              cursor: 'pointer',
              color: '#666'
            }}
            title="Close"
          >
            ✕
          </button>
          <h3>Validation Results</h3>
          <ul>
            {validationResults.map((res, idx) => (
              <li key={idx} style={{ color: res.valid ? 'green' : 'red' }}>
                {res.valid ? '✅' : '❌'} <strong>{res.file}</strong>: {res.valid ? 'Valid' : 'Invalid'}
                {!res.valid && (
                  <ul style={{ fontSize: '0.9em', color: '#666' }}>
                    {res.errors.map((err, i) => (
                      <li key={i}>{err.instancePath} {err.message}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        {/* Requirements List */}
        <div>
          <h2>Requirements List</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {specs.map(spec => (
              <div key={spec.id} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '8px', 
                background: 'white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <h3 style={{ margin: 0 }}>{spec.id}: {spec.title}</h3>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    background: getStatusColor(spec.status), 
                    color: 'white',
                    fontSize: '0.8rem'
                  }}>
                    {spec.status}
                  </span>
                </div>
                <p style={{ color: '#555', marginBottom: '10px' }}>{spec.description}</p>
                
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  <strong>Type:</strong> {spec.type} | <strong>Version:</strong> {spec.version}
                </div>
                
                {spec.acceptance_criteria && (
                  <div style={{ marginTop: '10px' }}>
                    <strong>Acceptance Criteria:</strong>
                    <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                      {spec.acceptance_criteria.map((criteria, i) => (
                        <li key={i}>{criteria}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Traceability Matrix */}
        <div>
          <h2>Traceability Matrix</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white' }}>
            <thead>
              <tr style={{ background: '#f5f5f5' }}>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Req ID</th>
                <th style={{ padding: '10px', border: '1px solid #ddd', textAlign: 'left' }}>Test Cases</th>
              </tr>
            </thead>
            <tbody>
              {specs.map(spec => (
                <tr key={spec.id}>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>{spec.id}</td>
                  <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                    {spec.traceability?.test_cases?.length > 0 ? (
                      spec.traceability.test_cases.map((tc, i) => (
                        <div key={i} style={{ 
                          background: '#e3f2fd', 
                          padding: '2px 6px', 
                          borderRadius: '4px', 
                          display: 'inline-block', 
                          margin: '2px' 
                        }}>
                          {tc}
                        </div>
                      ))
                    ) : (
                      <span style={{ color: '#999', fontStyle: 'italic' }}>None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RequirementsPage;
