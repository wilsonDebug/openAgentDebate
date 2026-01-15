import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MemberPanel = ({ agentsStatus = {}, activeSpeakerId, onRefresh, onLogout, socket, customAgents = [], isConnected = true, messages = [] }) => {
  const navigate = useNavigate();
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  
  // Dynamic Agent Generation based on status keys or defaults
  const FIXED_AGENT_IDS = ['proponent1', 'proponent2', 'proponent3', 'opponent1', 'opponent2', 'opponent3', 'judge', 'observer'];
  
  // Merge fixed IDs with any status IDs (to ensure we show all fixed agents + any new dynamic ones)
  const allAgentIds = Array.from(new Set([...FIXED_AGENT_IDS, ...Object.keys(agentsStatus)]))
      .filter(id => !customAgents.find(a => a.id === id));
      
  const getAgentInfo = (id) => {
      if (id.startsWith('proponent')) {
          const num = id.replace('proponent', '');
          const names = ['Alex', 'Emma', 'Max', 'Sophia', 'Lucas'];
          return { 
              id, 
              name: names[num-1] || `Proponent ${num}`, 
              role: 'Proponent', 
              color: '#2196F3', // Keep consistent blue
              label: `${num === '1' ? '一' : num === '2' ? '二' : num === '3' ? '三' : num}辩`
          };
      }
      if (id.startsWith('opponent')) {
          const num = id.replace('opponent', '');
          const names = ['Sam', 'Lily', 'Sarah', 'Oliver', 'Chloe'];
          return { 
              id, 
              name: names[num-1] || `Opponent ${num}`, 
              role: 'Opponent', 
              color: '#F44336', // Keep consistent red
              label: `${num === '1' ? '一' : num === '2' ? '二' : num === '3' ? '三' : num}辩`
          };
      }
      if (id === 'judge') return { id, name: 'Justice', role: 'Judge', color: '#9C27B0', label: '裁判' };
      if (id === 'observer') return { id, name: 'Observer', role: 'Observer', color: '#4CAF50', label: '观察员' };
      return { id, name: id, role: 'Unknown', color: '#999', label: '' };
  };

  const generatedAgents = allAgentIds.map(getAgentInfo);

  const agents = [...generatedAgents, ...customAgents.map(a => ({
    id: a.id,
    name: a.name,
    role: a.role,
    type: 'AI',
    color: a.type === 'proponent' ? '#2196F3' : 
           a.type === 'opponent' ? '#F44336' : 
           a.type === 'judge' ? '#9C27B0' : '#FF9800'
  }))].sort((a, b) => {
      // Sort by ID to ensure order (p1, p2, p3...)
      return a.id.localeCompare(b.id, undefined, {numeric: true});
  });

  const handleLogout = () => {
    if (window.confirm('确定要退出辩论室吗？')) {
      if (onLogout) {
        onLogout();
      }
      socket?.disconnect();
      navigate('/');
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  };

  // 获取指定成员的历史发言记录
  const getMemberHistory = (memberName) => {
    return messages.filter(msg => msg.name === memberName);
  };

  // 处理查看历史发言
  const handleViewHistory = (memberName, memberRole) => {
    setSelectedMember({ name: memberName, role: memberRole });
    setShowHistoryModal(true);
  };

  return (
    <div className="member-panel">
      <div className="panel-header">
        <h3>在线成员 ({agents.length})</h3>
        <button className="btn-refresh" onClick={onRefresh} title="刷新列表">
          ↻
        </button>
      </div>

      <div className="panel-content">
        <div className="section-title">🤖 正方</div>
        <ul className="member-list">
          {agents.filter(a => a.role === 'Proponent').map(agent => {
            const isSpeaking = (activeSpeakerId && activeSpeakerId === agent.id) || (agentsStatus[agent.id] === 'speaking');
            const isOffline = !isConnected;
            const hasHistory = messages.some(msg => msg.name === agent.name);
            
            return (
            <li key={agent.id} className="member-item agent" style={{ borderLeftColor: agent.color }}>
              <div className="member-info">
                <span className="member-name">
                  {agent.name}
                  {agent.label && <span style={{
                    fontSize: '0.7em', 
                    marginLeft: '5px', 
                    backgroundColor: '#eee', 
                    padding: '2px 4px', 
                    borderRadius: '4px',
                    color: '#666'
                  }}>{agent.label}</span>}
                </span>
              </div>
              <div className="member-status">
                <span className={`status-dot ${isOffline ? 'offline' : isSpeaking ? 'speaking' : 'online'}`}></span>
                {isOffline ? '离线' : isSpeaking ? '发言中' : '在线'}
              </div>
              <div style={{
                  maxHeight: hasHistory ? '30px' : '0',
                  opacity: hasHistory ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  marginTop: hasHistory ? '5px' : '0'
              }}>
                  <button 
                    onClick={() => handleViewHistory(agent.name, agent.role)}
                    style={{
                      padding: '3px 8px',
                      backgroundColor: agent.color,
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      width: '100%'
                    }}
                    title="查看历史发言"
                    disabled={!hasHistory}
                  >
                    📜 历史
                  </button>
              </div>
            </li>
          )})}
        </ul>

        <div className="section-title">🤖 反方</div>
        <ul className="member-list">
          {agents.filter(a => a.role === 'Opponent').map(agent => {
            const isSpeaking = (activeSpeakerId && activeSpeakerId === agent.id) || (agentsStatus[agent.id] === 'speaking');
            const isOffline = !isConnected;
            const hasHistory = messages.some(msg => msg.name === agent.name);

            return (
            <li key={agent.id} className="member-item agent" style={{ borderLeftColor: agent.color }}>
              <div className="member-info">
                <span className="member-name">
                  {agent.name}
                  {agent.label && <span style={{
                    fontSize: '0.7em', 
                    marginLeft: '5px', 
                    backgroundColor: '#eee', 
                    padding: '2px 4px', 
                    borderRadius: '4px',
                    color: '#666'
                  }}>{agent.label}</span>}
                </span>
              </div>
              <div className="member-status">
                <span className={`status-dot ${isOffline ? 'offline' : isSpeaking ? 'speaking' : 'online'}`}></span>
                {isOffline ? '离线' : isSpeaking ? '发言中' : '在线'}
              </div>
              <div style={{
                  maxHeight: hasHistory ? '30px' : '0',
                  opacity: hasHistory ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  marginTop: hasHistory ? '5px' : '0'
              }}>
                  <button 
                    onClick={() => handleViewHistory(agent.name, agent.role)}
                    style={{
                      padding: '3px 8px',
                      backgroundColor: agent.color,
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      width: '100%'
                    }}
                    title="查看历史发言"
                    disabled={!hasHistory}
                  >
                    📜 历史
                  </button>
              </div>
            </li>
          )})}
        </ul>

        <div className="section-title">🤖 裁判</div>
        <ul className="member-list">
          {agents.filter(a => a.role === 'Judge').map(agent => {
            const isSpeaking = (activeSpeakerId && activeSpeakerId === agent.id) || (agentsStatus[agent.id] === 'speaking');
            const isOffline = !isConnected;
            const hasHistory = messages.some(msg => msg.name === agent.name);

            return (
            <li key={agent.id} className="member-item agent" style={{ borderLeftColor: agent.color }}>
              <div className="member-info">
                <span className="member-name">
                  {agent.name}
                  {agent.label && <span style={{
                    fontSize: '0.7em', 
                    marginLeft: '5px', 
                    backgroundColor: '#eee', 
                    padding: '2px 4px', 
                    borderRadius: '4px',
                    color: '#666'
                  }}>{agent.label}</span>}
                </span>
              </div>
              <div className="member-status">
                <span className={`status-dot ${isOffline ? 'offline' : isSpeaking ? 'speaking' : 'online'}`}></span>
                {isOffline ? '离线' : isSpeaking ? '发言中' : '在线'}
              </div>
              <div style={{
                  maxHeight: hasHistory ? '30px' : '0',
                  opacity: hasHistory ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  marginTop: hasHistory ? '5px' : '0'
              }}>
                  <button 
                    onClick={() => handleViewHistory(agent.name, agent.role)}
                    style={{
                      padding: '3px 8px',
                      backgroundColor: agent.color,
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      width: '100%'
                    }}
                    title="查看历史发言"
                    disabled={!hasHistory}
                  >
                    📜 历史
                  </button>
              </div>
            </li>
          )})}
        </ul>

        <div className="section-title">🤖 观察员</div>
        <ul className="member-list">
          {agents.filter(a => a.role === 'Observer').map(agent => {
            const isSpeaking = (activeSpeakerId && activeSpeakerId === agent.id) || (agentsStatus[agent.id] === 'speaking');
            const isOffline = !isConnected;
            const hasHistory = messages.some(msg => msg.name === agent.name);

            return (
            <li key={agent.id} className="member-item agent" style={{ borderLeftColor: agent.color }}>
              <div className="member-info">
                <span className="member-name">
                  {agent.name}
                  {agent.label && <span style={{
                    fontSize: '0.7em', 
                    marginLeft: '5px', 
                    backgroundColor: '#eee', 
                    padding: '2px 4px', 
                    borderRadius: '4px',
                    color: '#666'
                  }}>{agent.label}</span>}
                </span>
              </div>
              <div className="member-status">
                <span className={`status-dot ${isOffline ? 'offline' : isSpeaking ? 'speaking' : 'online'}`}></span>
                {isOffline ? '离线' : isSpeaking ? '发言中' : '在线'}
              </div>
              <div style={{
                  maxHeight: hasHistory ? '30px' : '0',
                  opacity: hasHistory ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease-in-out',
                  marginTop: hasHistory ? '5px' : '0'
              }}>
                  <button 
                    onClick={() => handleViewHistory(agent.name, agent.role)}
                    style={{
                      padding: '3px 8px',
                      backgroundColor: agent.color,
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      width: '100%'
                    }}
                    title="查看历史发言"
                    disabled={!hasHistory}
                  >
                    📜 历史
                  </button>
              </div>
            </li>
          )})}
        </ul>
      </div>
      
      {/* 历史发言记录弹出框 */}
      {showHistoryModal && selectedMember && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '80%',
            maxHeight: '80%',
            overflow: 'auto',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '1px solid #eee',
              paddingBottom: '10px'
            }}>
              <h3 style={{ margin: 0, color: selectedMember.role === 'Proponent' ? '#2196F3' : 
                                                  selectedMember.role === 'Opponent' ? '#F44336' : 
                                                  selectedMember.role === 'Judge' ? '#9C27B0' : '#4CAF50' }}>
                {selectedMember.name} - 历史发言记录
              </h3>
              <button 
                onClick={() => setShowHistoryModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {getMemberHistory(selectedMember.name).length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic' }}>
                  暂无历史发言记录
                </p>
              ) : (
                getMemberHistory(selectedMember.name).map((msg, index) => (
                  <div key={index} style={{
                    border: '1px solid #eee',
                    borderRadius: '6px',
                    padding: '12px',
                    marginBottom: '10px',
                    backgroundColor: '#f9f9f9'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                      fontSize: '12px',
                      color: '#666'
                    }}>
                      <span style={{
                        fontWeight: 'bold',
                        color: selectedMember.role === 'Proponent' ? '#2196F3' : 
                               selectedMember.role === 'Opponent' ? '#F44336' : 
                               selectedMember.role === 'Judge' ? '#9C27B0' : '#4CAF50'
                      }}>
                        {msg.role}
                      </span>
                      <span>{new Date(msg.timestamp).toLocaleString()}</span>
                    </div>
                    <div style={{
                      fontSize: '14px',
                      lineHeight: '1.5',
                      color: '#333',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      
      <div className="panel-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>更新时间: {new Date().toLocaleTimeString()}</span>
            <button 
                onClick={handleLogout}
                className="btn-exit"
            >
                退出房间
            </button>
        </div>
      </div>
    </div>
  );
};

export default MemberPanel;
