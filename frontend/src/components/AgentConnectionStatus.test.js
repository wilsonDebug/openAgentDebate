import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AgentConnectionStatus from './AgentConnectionStatus';

describe('AgentConnectionStatus', () => {
  const mockAgentsStatus = {
    judge: 'idle',
    proponent: 'speaking',
    opponent: 'idle',
    observer: 'offline'
  };

  test('renders agent status cards correctly', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={true} isExpanded={true} />);
    
    expect(screen.getByText('Alex')).toBeInTheDocument();
    expect(screen.getByText('Emma')).toBeInTheDocument();
    expect(screen.getByText('Sam')).toBeInTheDocument();
    expect(screen.getByText('Lily')).toBeInTheDocument();
    expect(screen.getByText('Justice')).toBeInTheDocument();
    expect(screen.getByText('Observer')).toBeInTheDocument();
  });

  test('displays correct status indicators', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={true} isExpanded={true} />);
    
    expect(screen.getAllByText('在线')).toHaveLength(3); // opponent1, opponent2, judge
    expect(screen.getAllByText('发言中')).toHaveLength(2); // proponent1, proponent2
    expect(screen.getByText('离线')).toBeInTheDocument(); // observer角色
  });

  test('shows connected status when connected', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={true} isExpanded={true} />);
    
    expect(screen.getByText('✓ 服务器连接正常')).toBeInTheDocument();
  });

  test('shows disconnected status when not connected', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={false} isExpanded={true} />);
    
    expect(screen.getByText('✗ 服务器连接断开')).toBeInTheDocument();
  });

  test.skip('updates connection duration over time', async () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={true} isExpanded={true} />);
    
    await waitFor(() => {
      const durationElement = screen.queryByText(/\d+秒|\d+分\d+秒|\d+小时\d+分钟/);
      expect(durationElement).toBeInTheDocument();
    }, { timeout: 6000 });
  });

  test('displays agent roles correctly', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={true} isExpanded={true} />);
    
    expect(screen.getAllByText('正方')).toHaveLength(2);
    expect(screen.getAllByText('反方')).toHaveLength(2);
    expect(screen.getByText('裁判')).toBeInTheDocument();
    expect(screen.getByText('观察者')).toBeInTheDocument();
  });

  test('shows all agents as offline when server is disconnected', () => {
    render(<AgentConnectionStatus agentsStatus={mockAgentsStatus} isConnected={false} isExpanded={true} />);
    
    // 验证所有Agent都显示为离线状态
    expect(screen.getAllByText('离线')).toHaveLength(6);
    
    // 验证在线计数显示为0/6
    expect(screen.getByText('0/6 agents 在线')).toBeInTheDocument();
    
    // 验证服务器连接断开提示
    expect(screen.getByText('✗ 服务器连接断开')).toBeInTheDocument();
  });
});