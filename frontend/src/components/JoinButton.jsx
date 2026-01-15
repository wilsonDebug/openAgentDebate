import React, { useState } from 'react';

const JoinButton = ({ onJoin }) => {
  const [status, setStatus] = useState('idle');

  const handleClick = async () => {
    if (status === 'loading' || status === 'success') return;

    setStatus('loading');
    
    try {
      if (onJoin) {
        await onJoin();
      }
      setStatus('success');
    } catch (error) {
      console.error('Join failed:', error);
      setStatus('idle');
    }
  };

  return (
    <button
      className="join-btn"
      onClick={handleClick}
      disabled={status === 'loading' || status === 'success'}
      style={{
        padding: '10px 24px',
        fontSize: '1.1rem',
        fontWeight: '600',
        color: 'white',
        backgroundColor: status === 'success' ? '#4CAF50' : '#4CAF50',
        border: 'none',
        borderRadius: '8px',
        cursor: status === 'loading' || status === 'success' ? 'not-allowed' : 'pointer',
        opacity: status === 'loading' || status === 'success' ? 0.8 : 1,
        transition: 'all 0.2s'
      }}
    >
      {status === 'idle' && '加入'}
      {status === 'loading' && '加入中...'}
      {status === 'success' && '已加入'}
    </button>
  );
};

export default JoinButton;