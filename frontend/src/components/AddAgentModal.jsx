import React, { useState } from 'react';
import './AddAgentModal.css';

const AddAgentModal = ({ isOpen, onClose, onAdd }) => {
  const [agentType, setAgentType] = useState('observer');
  const [agentName, setAgentName] = useState('');
  const [agentRole, setAgentRole] = useState('Observer');

  const agentTypes = [
    { id: 'proponent', name: '正方 (Proponent)', color: '#2196F3', description: '支持论点的一方' },
    { id: 'opponent', name: '反方 (Opponent)', color: '#F44336', description: '反对论点的一方' },
    { id: 'judge', name: '裁判 (Judge)', color: '#9C27B0', description: '主持辩论并做出裁决' },
    { id: 'observer', name: '观察员 (Observer)', color: '#FF9800', description: '旁观者，不参与辩论' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!agentName.trim()) {
      alert('请输入成员名称');
      return;
    }

    const newAgent = {
      id: `agent-${Date.now()}`,
      name: agentName.trim(),
      type: agentType,
      role: agentTypes.find(t => t.id === agentType)?.name || 'Observer'
    };

    onAdd(newAgent);
    setAgentName('');
    setAgentType('observer');
    setAgentRole('Observer');
    onClose();
  };

  const handleTypeChange = (typeId) => {
    setAgentType(typeId);
    const type = agentTypes.find(t => t.id === typeId);
    if (type) {
      setAgentRole(type.name);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>添加新成员</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="add-agent-form">
          <div className="form-group">
            <label>成员名称 *</label>
            <input
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="请输入成员名称"
              maxLength={20}
            />
          </div>

          <div className="form-group">
            <label>选择角色 *</label>
            <div className="role-selector">
              {agentTypes.map(type => (
                <div
                  key={type.id}
                  className={`role-option ${agentType === type.id ? 'selected' : ''}`}
                  onClick={() => handleTypeChange(type.id)}
                  style={{ '--role-color': type.color }}
                >
                  <div className="role-color-indicator" style={{ backgroundColor: type.color }}></div>
                  <div className="role-info">
                    <span className="role-name">{type.name}</span>
                    <span className="role-desc">{type.description}</span>
                  </div>
                  {agentType === type.id && <div className="check-mark">✓</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn-confirm">
              添加成员
            </button>
          </div>
        </form>

        <div className="role-legend-preview">
          <h4>角色颜色说明</h4>
          <div className="legend-items">
            {agentTypes.slice(0, 3).map(type => (
              <div key={type.id} className="legend-item">
                <div className="legend-color" style={{ backgroundColor: type.color }}></div>
                <span>{type.name.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddAgentModal;
