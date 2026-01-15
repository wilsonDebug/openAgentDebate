import React, { useState, useEffect } from 'react';
import './AgentConnectionStatus.css';

const AgentConnectionStatus = ({ agentsStatus, isConnected, isExpanded, onToggleExpanded, onReconnect }) => {
  const [connectionTimes, setConnectionTimes] = useState({});
  const [connectionTimestamps, setConnectionTimestamps] = useState({});
  const [reconnectAttempts, setReconnectAttempts] = useState({});
  const [serverConnectionTime, setServerConnectionTime] = useState(null);
  const [serverConnectionTimestamp, setServerConnectionTimestamp] = useState(null);

  // 初始化连接时间和时间戳
  useEffect(() => {
    const now = Date.now();
    const updatedTimes = {};
    const updatedTimestamps = {};
    
    agentOrder.forEach(agentId => {
      const status = getAgentStatus(agentId);
      const currentTime = connectionTimes[agentId];
      
      // 只有当agent在线且当前没有连接时间时，才设置连接时间
      if ((status === 'idle' || status === 'thinking' || status === 'speaking') && !currentTime) {
        updatedTimes[agentId] = now;
        updatedTimestamps[agentId] = now;
      } else if (status === 'offline' && currentTime) {
        // 当agent离线时，清除连接时间
        updatedTimes[agentId] = null;
        updatedTimestamps[agentId] = null;
      }
    });
    
    // 只有在有更新时才调用setState
    if (Object.keys(updatedTimes).length > 0) {
      setConnectionTimes(prev => ({ ...prev, ...updatedTimes }));
      setConnectionTimestamps(prev => ({ ...prev, ...updatedTimestamps }));
    }
  }, [agentsStatus, isConnected, connectionTimes]);

  // 每秒更新一次以实现连接时长的实时显示
  useEffect(() => {
    const interval = setInterval(() => {
      // 这里不需要修改connectionTimes或connectionTimestamps
      // 只需要触发组件重渲染，让formatDuration函数重新计算时长
      setConnectionTimes(prev => prev);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    agentOrder.forEach(agentId => {
      const status = getAgentStatus(agentId);
      const hasTimestamp = connectionTimestamps[agentId];
      const attempts = reconnectAttempts[agentId] || 0;
      
      if (status === 'offline' && !hasTimestamp && attempts === 0) {
        console.log(`Agent ${agentId} is offline and has no timestamp, attempting auto-reconnect...`);
        
        setTimeout(() => {
          handleReconnectAgent(agentId);
        }, 2000);
      }
    });
  }, [agentsStatus, connectionTimestamps]);

  useEffect(() => {
    agentOrder.forEach(agentId => {
      const status = getAgentStatus(agentId);
      const hasTimestamp = connectionTimestamps[agentId];
      
      if (status !== 'offline' && hasTimestamp) {
        setReconnectAttempts(prev => ({
          ...prev,
          [agentId]: 0
        }));
      }
    });
  }, [agentsStatus, connectionTimestamps]);

  useEffect(() => {
    if (isConnected && !serverConnectionTime) {
      setServerConnectionTime(Date.now());
      setServerConnectionTimestamp(Date.now());
    } else if (!isConnected && serverConnectionTime) {
      setServerConnectionTime(null);
      setServerConnectionTimestamp(null);
    }
  }, [isConnected, serverConnectionTime]);

  useEffect(() => {
    if (serverConnectionTime) {
      const interval = setInterval(() => {
        setServerConnectionTime(prev => prev);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [serverConnectionTime]);

  const formatDuration = (startTime) => {
    if (!startTime) return '-';
    const now = Date.now();
    const diff = Math.floor((now - startTime) / 1000);
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    } else if (minutes > 0) {
      return `${minutes}分${seconds}秒`;
    } else {
      return `${seconds}秒`;
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  };

  const handleReconnectAgent = (agentId) => {
    const attempts = reconnectAttempts[agentId] || 0;
    
    if (attempts >= 1) {
      console.log(`Agent ${agentId} has already been reconnected ${attempts} time(s), skipping...`);
      return;
    }
    
    console.log(`Attempting to reconnect agent ${agentId}...`);
    
    setReconnectAttempts(prev => ({
      ...prev,
      [agentId]: attempts + 1
    }));

    if (onReconnect) {
      onReconnect();
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'idle':
        return { text: '在线', color: '#4CAF50', icon: '●', bgColor: '#E8F5E9' };
      case 'speaking':
        return { text: '发言中', color: '#2196F3', icon: '●', bgColor: '#E3F2FD' };
      case 'thinking':
        return { text: '思考中', color: '#FF9800', icon: '●', bgColor: '#FFF3E0' };
      case 'offline':
        return { text: '离线', color: '#F44336', icon: '○', bgColor: '#FFEBEE' };
      default:
        return { text: '未知', color: '#9E9E9E', icon: '○', bgColor: '#F5F5F5' };
    }
  };

  const agentNames = {
    proponent1: 'Alex',
    proponent2: 'Emma',
    proponent3: 'Max',
    opponent1: 'Sam',
    opponent2: 'Lily',
    opponent3: 'Sarah',
    judge: 'Justice',
    observer: 'Observer'
  };

  const agentIds = {
    proponent1: 'PROP-001',
    proponent2: 'PROP-002',
    proponent3: 'PROP-003',
    opponent1: 'OPP-001',
    opponent2: 'OPP-002',
    opponent3: 'OPP-003',
    judge: 'JUDGE-001',
    observer: 'OBSV-001'
  };

  const agentRoles = {
    proponent1: '正方',
    proponent2: '正方',
    proponent3: '正方',
    opponent1: '反方',
    opponent2: '反方',
    opponent3: '反方',
    judge: '裁判',
    observer: '观察者'
  };

  const agentColors = {
    proponent1: '#F44336', // Red
    proponent2: '#D32F2F',
    proponent3: '#C62828',
    opponent1: '#2196F3', // Blue
    opponent2: '#1976D2',
    opponent3: '#1565C0',
    judge: '#9C27B0',
    observer: '#4CAF50'
  };

  const agentOrder = ['proponent1', 'proponent2', 'proponent3', 'opponent1', 'opponent2', 'opponent3', 'judge', 'observer'];

  const getAgentStatus = (agentId) => {
    // 如果服务器连接断开，所有Agent都显示为离线
    if (!isConnected) {
      return 'offline';
    }
    
    if (agentId.startsWith('proponent')) {
      return agentsStatus.proponent || 'idle';
    } else if (agentId.startsWith('opponent')) {
      return agentsStatus.opponent || 'idle';
    } else if (agentId === 'judge') {
      return agentsStatus.judge || 'idle';
    } else if (agentId === 'observer') {
      return agentsStatus.observer || 'idle';
    }
    return 'idle';
  };

  const getOnlineCount = () => {
    return agentOrder.filter(agentId => {
      const status = getAgentStatus(agentId);
      return status !== 'offline';
    }).length;
  };

  const getTotalCount = () => {
    return agentOrder.length;
  };

  const getAgentCount = () => {
    return agentOrder.length;
  };

  return (
    <div className={`agent-connection-status ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className="status-header-bar">
        <button 
          className="status-toggle-button"
          onClick={onToggleExpanded}
          title={isExpanded ? '收起状态面板' : '展开状态面板'}
        >
          <span className="status-icon">
            {isConnected ? '🟢' : '🔴'}
          </span>
          <span className="status-text">
            {getOnlineCount()}/{getTotalCount()} agents 在线
          </span>
          <span className="toggle-icon">
            {isExpanded ? '▼' : '▶'}
          </span>
        </button>
      </div>
      
      {isExpanded && (
        <>
          <h3>Agent 连接状态</h3>
          <table>
            <thead>
              <tr>
                <th>Agent名称</th>
                <th>Agent ID</th>
                <th>角色</th>
                <th>链接时长</th>
                <th>连接时间</th>
                <th>连接状态</th>
              </tr>
            </thead>
            <tbody>
              {agentOrder.map(agentId => {
                const status = getAgentStatus(agentId);
                const statusInfo = getStatusInfo(status);
                const connectionTime = connectionTimes[agentId];
                const connectionTimestamp = connectionTimestamps[agentId];
                
                return (
                  <tr key={agentId}>
                    <td>{agentNames[agentId]}</td>
                    <td>{agentIds[agentId]}</td>
                    <td>{agentRoles[agentId]}</td>
                    <td>{formatDuration(connectionTime)}</td>
                    <td>{formatTimestamp(connectionTimestamp)}</td>
                    <td>
                      {statusInfo.icon} {statusInfo.text}
                      {status === 'offline' && (
                        <button onClick={() => handleReconnectAgent(agentId)} title="重新连接此Agent">
                          重连
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="overall-status">
            <div className="status-row">
              <span className={`status-badge ${isConnected ? 'connected' : 'disconnected'}`}>
                {isConnected ? '✓ 服务器连接正常' : '✗ 服务器连接断开'}
              </span>
              {isConnected && onReconnect && (
                <button 
                  className="btn-reconnect"
                  onClick={onReconnect}
                  title="重新连接服务器"
                >
                  重新连接服务器
                </button>
              )}
              {!isConnected && onReconnect && (
                <button 
                  className="btn-reconnect"
                  onClick={onReconnect}
                  title="重新连接服务器"
                >
                  连接服务器
                </button>
              )}
            </div>
            {isConnected && (
              <div className="server-connection-info">
                <span className="connection-info">
                  连接时间: {formatTimestamp(serverConnectionTimestamp)}
                </span>
                <span className="connection-info">
                  持续时长: {formatDuration(serverConnectionTime)}
                </span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AgentConnectionStatus;