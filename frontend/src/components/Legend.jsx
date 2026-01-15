import React, { useState } from 'react';
import './Legend.css';

const Legend = ({ agents = [], guests = [], onToggle }) => {
  console.log('Legend rendering', { agents, guests });
  const [isExpanded, setIsExpanded] = useState(true);
  
  const roleDefinitions = [
    { 
      id: 'proponent', 
      name: '正方', 
      nameEn: 'Proponent',
      color: '#2196F3',
      description: '支持论点的一方，负责提出和论证己方观点',
      icon: '✓'
    },
    { 
      id: 'opponent', 
      name: '反方', 
      nameEn: 'Opponent',
      color: '#F44336',
      description: '反对论点的一方，负责提出质疑和反驳',
      icon: '✗'
    },
    { 
      id: 'judge', 
      name: '裁判', 
      nameEn: 'Judge',
      color: '#9C27B0',
      description: '主持辩论，确保流程公正，判定胜负',
      icon: '⚖'
    },
    { 
      id: 'observer', 
      name: '观察员', 
      nameEn: 'Observer',
      color: '#4CAF50',
      description: '观察辩论过程，提供客观分析和数据支持',
      icon: '🔍'
    }
  ];

  const getMembersByRole = (roleId) => {
    const roleAgents = agents.filter(a => a.role?.toLowerCase().includes(roleId) || a.type === roleId);
    const roleGuests = guests.filter(g => g.role === roleId);
    return [...roleAgents, ...roleGuests];
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
    if (onToggle) {
      onToggle(!isExpanded);
    }
  };

  return (
    <div className="legend-container">
      <div className="legend-header">
        <h2>👥 角色说明</h2>
        <button 
          className="legend-toggle-btn" 
          onClick={handleToggle}
          title={isExpanded ? "收起" : "展开"}
        >
          {isExpanded ? '▼' : '▲'}
        </button>
      </div>

      {isExpanded && (
        <div className="legend-content">
          <div className="legend-intro">
            <div className="intro-icon">📖</div>
            <p>辩论系统采用四方角色机制，确保公平和专业性</p>
          </div>

          <div className="role-list">
            {roleDefinitions.map(role => {
              const members = getMembersByRole(role.id);
              
              return (
                <div key={role.id} className="role-card" style={{ '--role-color': role.color }}>
                  <div className="role-card-header">
                    <div className="role-icon" style={{ backgroundColor: role.color }}>
                      {role.icon}
                    </div>
                    <div className="role-title">
                      <h3>{role.name}</h3>
                      <span className="role-name-en">{role.nameEn}</span>
                    </div>
                    <div className="member-count">
                      <span className="count-number">{members.length}</span>
                      <span className="count-label">人</span>
                    </div>
                  </div>
                  
                  <p className="role-description">{role.description}</p>
                  
                  <div className="role-members">
                    {members.length === 0 ? (
                      <div className="no-members">
                        <span className="empty-icon">👥</span>
                        <span>暂无人</span>
                      </div>
                    ) : (
                      <ul className="member-list">
                        {members.map((member, idx) => (
                          <li key={member.id || idx} className="member-item">
                            <div 
                              className="member-avatar" 
                              style={{ backgroundColor: role.color }}
                            >
                              {member.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <span className="member-name">{member.name}</span>
                            {member.isAgent && (
                              <span className="agent-badge">AI</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  
                  <div className="role-indicator">
                    <div className="color-stripe" style={{ backgroundColor: role.color }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Legend;