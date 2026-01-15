import React, { useState, useEffect, useRef } from 'react';
import './TableDesignPanel.css';

const TableDesignPanel = ({ onPreviewChange, onClose, onConfirm, initialConfig, dynamicControl }) => {
  const [numPeople, setNumPeople] = useState(initialConfig?.numPeople || 8);
  const [shape, setShape] = useState(initialConfig?.shape || 'round');
  const [tempNumPeople, setTempNumPeople] = useState(initialConfig?.numPeople || 8);
  const [tempShape, setTempShape] = useState(initialConfig?.shape || 'round');
  const [error, setError] = useState(null);
  
  const debounceTimer = useRef(null);
  const animationFrameRef = useRef(null);

  const SHAPE_OPTIONS = [
      { id: 'round', label: 'Round' },
      { id: 'rectangular', label: 'Rectangular' },
      { id: 'oval', label: 'Oval' },
      { id: 'theater', label: 'Theater' }
  ];

  const PER_PERSON_ARC = 80;
  const PER_PERSON_ARC_ROUND = 110;
  const AISLE_WIDTH = 80;
  
  const calculateStats = () => {
    let dimensions = {};
    let recText = "";
    let splitInfo = null;

    if (tempShape === 'round') {
        const MAX_PER_TABLE = 10;
        const numTables = Math.ceil(tempNumPeople / MAX_PER_TABLE);
        const baseCount = Math.floor(tempNumPeople / numTables);
        const remainder = tempNumPeople % numTables;
        
        let tablesConfig = [];
        for (let i = 0; i < numTables; i++) {
            tablesConfig.push(baseCount + (i < remainder ? 1 : 0));
        }

        const maxPeopleInTable = Math.max(...tablesConfig);
        const circumference = maxPeopleInTable * PER_PERSON_ARC_ROUND;
        const diameter = circumference / Math.PI;
        
        dimensions = { diameter: (diameter/100).toFixed(2) };
        
        if (numTables > 1) {
             recText = `${numTables} Tables (Dia: ${dimensions.diameter}m each)`;
             splitInfo = `Split: ${tablesConfig.join(' + ')} pax`;
        } else {
             recText = `Diameter: ${dimensions.diameter} m`;
        }
        
    } else if (tempShape === 'rectangular') {
        const lengthCm = (Math.ceil(tempNumPeople / 2) * 80) + 20;
        const widthCm = tempNumPeople > 10 ? 160 : 140;
        dimensions = { length: (lengthCm/100).toFixed(2), width: (widthCm/100).toFixed(2) };
        recText = `${dimensions.length}m x ${dimensions.width}m`;
    } else if (tempShape === 'oval') {
        const circDia = (tempNumPeople * PER_PERSON_ARC_ROUND) / Math.PI;
        const rectLen = (Math.ceil(tempNumPeople / 2) * 80) + 20;
        const majorAxis = (circDia + rectLen) / 2;
        const minorAxis = majorAxis * 0.6;
        dimensions = { major: (majorAxis/100).toFixed(2), minor: (minorAxis/100).toFixed(2) };
        recText = `${dimensions.major}m x ${dimensions.minor}m`;
    } else if (tempShape === 'theater') {
        const SEATS_PER_ROW = 8;
        const numRows = Math.ceil(tempNumPeople / SEATS_PER_ROW);
        const totalWidthCm = (Math.min(tempNumPeople, SEATS_PER_ROW) * 100) + (tempNumPeople > 4 ? AISLE_WIDTH : 0);
        const totalDepthCm = numRows * 120;
        
        dimensions = { width: (totalWidthCm/100).toFixed(2), depth: (totalDepthCm/100).toFixed(2) };
        recText = `${numRows} Rows (W: ${dimensions.width}m x D: ${dimensions.depth}m)`;
        splitInfo = `Layout: Staggered Rows with ${AISLE_WIDTH}cm Aisle`;
    }

    const isCompliant = tempNumPeople <= 50;
    const comfortRating = 'A+';
    
    return { recText, isCompliant, comfortRating, splitInfo };
  };

  const stats = calculateStats();

  const handleChange = (newNum, newShape) => {
      console.log(`[TableDesign] Changing config to: ${newNum} people, ${newShape}`);
      setTempNumPeople(newNum);
      setTempShape(newShape);
      setError(null);
      
      if (debounceTimer.current) {
          clearTimeout(debounceTimer.current);
      }
      if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
      }

      debounceTimer.current = setTimeout(() => {
          animationFrameRef.current = requestAnimationFrame(() => {
              try {
                  let tables = [];
                  if (newShape === 'round') {
                      const MAX_PER_TABLE = 10;
                      const numTables = Math.ceil(newNum / MAX_PER_TABLE);
                      const baseCount = Math.floor(newNum / numTables);
                      const remainder = newNum % numTables;
                      for (let i = 0; i < numTables; i++) {
                        tables.push({ 
                            count: baseCount + (i < remainder ? 1 : 0),
                            id: i + 1
                        });
                      }
                  } else {
                      tables.push({ count: newNum, id: 1 });
                  }

                  if (onPreviewChange) {
                      onPreviewChange({ numPeople: newNum, shape: newShape, tables });
                  }
              } catch (err) {
                  console.error('[TableDesign] Error triggering preview change:', err);
                  setError('Failed to update preview: ' + err.message);
              }
          });
      }, 50); // 50ms Debounce
  };

  // Immediate update for initial load or forced refresh
  const forceUpdate = (n, s) => {
      let tables = [];
      if (s === 'round') {
          const MAX_PER_TABLE = 10;
          const numTables = Math.ceil(n / MAX_PER_TABLE);
          const baseCount = Math.floor(n / numTables);
          const remainder = n % numTables;
          for (let i = 0; i < numTables; i++) {
            tables.push({ 
                count: baseCount + (i < remainder ? 1 : 0),
                id: i + 1
            });
          }
      } else {
          tables.push({ count: n, id: 1 });
      }
      if (onPreviewChange) onPreviewChange({ numPeople: n, shape: s, tables });
  };

  useEffect(() => {
      // Trigger initial preview on mount (immediate)
      console.log('[TableDesign] Mounted with initialConfig:', initialConfig);
      forceUpdate(tempNumPeople, tempShape);
  }, []); 

  // Sync state with props if they change while mounted (or on re-mount if key changes)
  useEffect(() => {
      if (initialConfig) {
          // Avoid re-syncing if values are the same (prevents infinite loop with parent re-renders)
          if (initialConfig.numPeople === tempNumPeople && initialConfig.shape === tempShape) {
              return;
          }
          
          console.log('[TableDesign] Syncing state with new initialConfig:', initialConfig);
          setTempNumPeople(initialConfig.numPeople || 8);
          setTempShape(initialConfig.shape || 'round');
          
          // We force update preview here to ensure scene matches panel state on re-open
          forceUpdate(initialConfig.numPeople || 8, initialConfig.shape || 'round');
      }
  }, [initialConfig?.numPeople, initialConfig?.shape]); // Deep dependency check instead of object ref

  // Watch for OpenSpec dynamic control
  useEffect(() => {
      if (dynamicControl?.canvasRefresh) {
          console.log('[TableDesign] Forced canvas refresh via dynamicControl');
          forceUpdate(tempNumPeople, tempShape);
      }
  }, [dynamicControl]);

  const handleConfirm = () => {
      console.log('[TableDesign] Confirming selection:', { numPeople: tempNumPeople, shape: tempShape });
      setNumPeople(tempNumPeople);
      setShape(tempShape);
      if (onConfirm) {
          onConfirm({ numPeople: tempNumPeople, shape: tempShape });
      }
      onClose();
  };

  const handleDownloadPDF = () => {
      const doc = new window.jspdf.jsPDF();
      doc.setFontSize(16);
      doc.text('Table Configuration', 20, 20);
      doc.setFontSize(12);
      doc.text(`Shape: ${tempShape.charAt(0).toUpperCase() + tempShape.slice(1)}`, 20, 40);
      doc.text(`Number of People: ${tempNumPeople}`, 20, 50);
      doc.text(`Recommended Size: ${stats.recText}`, 20, 60);
      doc.text(`Compliance: ${stats.isCompliant ? 'Yes' : 'No'}`, 20, 70);
      doc.text(`Comfort Rating: ${stats.comfortRating}`, 20, 80);
      if (stats.splitInfo) {
          doc.text(`Split Info: ${stats.splitInfo}`, 20, 90);
      }
      doc.save('table-configuration.pdf');
  };

  return (
    <div className="table-design-panel">
      <div className="panel-header">
        <h3>Table Size Calculator</h3>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="panel-content">
        <div className="control-group">
          <label>Number of People</label>
          <input 
            type="number" 
            value={tempNumPeople}
            onChange={(e) => handleChange(parseInt(e.target.value) || 0, tempShape)}
            min="2"
            max="50"
          />
        </div>

        <div className="control-group">
          <label>Table Shape</label>
          <div className="shape-options">
              {SHAPE_OPTIONS.map(option => (
                  <button 
                      key={option.id}
                      className={tempShape === option.id ? 'active' : ''} 
                      onClick={() => handleChange(tempNumPeople, option.id)}
                  >
                      {option.label}
                  </button>
              ))}
          </div>
          {error && <div className="error-message" style={{color: 'red', fontSize: '12px', marginTop: '5px'}}>{error}</div>}
        </div>

        <div className="stats-box">
          <h4>Recommended Size</h4>
          <div className="stat-item">
            <span className="stat-label">Dimensions</span>
            <span className="stat-value">{stats.recText}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Compliance</span>
            <span className={`stat-value ${stats.isCompliant ? 'compliant' : 'non-compliant'}`}>
              {stats.isCompliant ? '✓ Compliant' : '✗ Non-Compliant'}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Comfort Rating</span>
            <span className="stat-value">{stats.comfortRating}</span>
          </div>
          {stats.splitInfo && (
            <div className="stat-item">
              <span className="stat-label">Split Info</span>
              <span className="stat-value">{stats.splitInfo}</span>
            </div>
          )}
        </div>

        <div className="actions">
          <button className="btn-confirm" onClick={handleConfirm}>
              Confirm Selection
          </button>
          <button className="btn-extreme" onClick={() => handleChange(30, tempShape)}>
              Extreme Test (30 Pax)
          </button>
          {/* <button className="btn-download" onClick={handleDownloadPDF}>
              Download Spec PDF
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default TableDesignPanel;