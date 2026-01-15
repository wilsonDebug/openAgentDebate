import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('AI 发展是否会威胁人类就业？');
  const [error, setError] = useState('');

  const handleTopicChange = (e) => {
    setTopic(e.target.value);
    if (error) setError('');
  };

  const handleStartDebate = (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Debate topic is required');
      return;
    }
    // Navigate to debate page with the topic
    navigate('/debate', { state: { customTopic: topic.trim() } });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      background: '#f0f2f5',
      color: '#333',
      padding: '20px'
    }}>
      {/* Header with left-aligned title */}
      <header style={{
        marginBottom: '40px',
        paddingBottom: '20px',
        borderBottom: '2px solid #e0e0e0'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          margin: 0,
          textAlign: 'left',
          color: '#2196F3'
        }}>
          AI Agent Debate System
        </h1>
      </header>

      {/* Main content with centered topic input area */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        maxWidth: '800px',
        margin: '0 auto',
        width: '100%'
      }}>
        <p style={{
          fontSize: '1.1rem',
          textAlign: 'center',
          marginBottom: '30px',
          color: '#666',
          maxWidth: '600px'
        }}>
          Welcome to the autonomous debate platform where AI agents discuss complex topics in real-time.
          Watch as Proponent, Opponent, and Judge agents engage in a structured debate.
        </p>

        {/* Topic input area */}
        <div style={{
          width: '100%',
          background: 'white',
          padding: '30px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            marginBottom: '20px',
            textAlign: 'center',
            color: '#333'
          }}>
            Add Debate Topic
          </h2>

          <form onSubmit={handleStartDebate} style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <div>
              <label htmlFor="topic" style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: '600',
                color: '#555'
              }}>
                Debate Topic
              </label>
              <textarea
                id="topic"
                value={topic}
                onChange={handleTopicChange}
                placeholder="Enter a debate topic (e.g., 'Should AI be regulated?')"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '1rem',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  resize: 'vertical',
                  minHeight: '100px',
                  fontFamily: 'inherit',
                  transition: 'border-color 0.3s ease'
                }}
                onFocus={(e) => {
                  e.target.borderColor = '#2196F3';
                  if (error) setError('');
                }}
                onBlur={(e) => {
                  if (!e.target.value.trim()) {
                    e.target.borderColor = '#ddd';
                  }
                }}
              />
              {error && (
                <p style={{
                  color: '#F44336',
                  fontSize: '0.9rem',
                  marginTop: '5px',
                  marginBottom: 0
                }}>
                  {error}
                </p>
              )}
            </div>

            {/* Start button */}
            <button
              type="submit"
              style={{
                padding: '15px 30px',
                fontSize: '1.2rem',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                alignSelf: 'center',
                minWidth: '200px'
              }}
              onMouseEnter={(e) => {
                e.target.backgroundColor = '#45a049';
                e.target.transform = 'translateY(-2px)';
                e.target.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.target.backgroundColor = '#4CAF50';
                e.target.transform = 'translateY(0)';
                e.target.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
              }}
            >
              Start Debate
            </button>
          </form>
        </div>

        {/* Additional info */}
        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          color: '#666',
          fontSize: '0.9rem'
        }}>
          <p>AI agents will automatically generate arguments for both sides of the topic.</p>
        </div>
      </main>
    </div>
  );
}
