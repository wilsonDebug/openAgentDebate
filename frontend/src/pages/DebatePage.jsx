import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useNavigate, useLocation } from 'react-router-dom';
import Scene from '../components/Scene';
import MemberPanel from '../components/MemberPanel';
import TableDesignPanel from '../components/TableDesignPanel';
import AgentConnectionStatus from '../components/AgentConnectionStatus';
import AddAgentModal from '../components/AddAgentModal';
import Legend from '../components/Legend';
// import Stage2D from '../components/Stage2D'; // Removed per user request
// import JudgeMonitor from '../components/JudgeMonitor'; // Removed per user request
// import VoiceConfigPanel from '../components/VoiceConfigPanel'; // Voice Config Hidden
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { useDraggable } from '../hooks/useDraggable';
import '../components/MemberPanel.css';
import '../App.css';

const socket = io('http://localhost:3000');

export default function DebatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [agentsStatus, setAgentsStatus] = useState({ judge: 'idle', proponent: 'idle', opponent: 'idle', observer: 'idle' });
  const [debateStatus, setDebateStatus] = useState('idle');
  const [isConnected, setIsConnected] = useState(false);
  const [guests, setGuests] = useState([]);
  const [addedAgents, setAddedAgents] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(null);
  const [roundCount, setRoundCount] = useState(0);
  const [maxRounds, setMaxRounds] = useState(3);
  const [winner, setWinner] = useState(null);
  const [showSummaryPhase, setShowSummaryPhase] = useState(false);
  const [summarySpeakers, setSummarySpeakers] = useState({ proponent: null, opponent: null });
  const chatContainerRef = useRef(null);
  // Replaced simple timestamp ref with a Set for robust deduplication
  const readMessageIdsRef = useRef(new Set());
  const speechStartTimeRef = useRef(null);
  
  const [streamingContent, setStreamingContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false); // New state to prevent flash of content
  
  const [showVoiceConfig, setShowVoiceConfig] = useState(false);
  
  // Default Voice Config (Male Preference)
  const DEFAULT_VOICE_CONFIG = {
      judge: { pitch: 0.8, rate: 0.9, lang: 'zh-CN', gender: 'male', volume: 1.0 },
      proponent: { pitch: 1.0, rate: 1.1, lang: 'zh-CN', gender: 'male', volume: 1.0 },
      opponent: { pitch: 1.0, rate: 1.05, lang: 'zh-CN', gender: 'male', volume: 1.0 }
  };
  
  const [voiceConfig, setVoiceConfig] = useState(DEFAULT_VOICE_CONFIG);

  // Load voice config
  useEffect(() => {
    const saved = localStorage.getItem('voiceConfig');
    if (saved) {
        try {
            setVoiceConfig(JSON.parse(saved));
        } catch (e) {
            console.error('Failed to parse voice config', e);
        }
    } else {
        // Explicitly save default on first load to ensure persistence
        localStorage.setItem('voiceConfig', JSON.stringify(DEFAULT_VOICE_CONFIG));
    }
  }, []);

  const handleSaveVoiceConfig = (newConfig) => {
      setVoiceConfig(newConfig);
      localStorage.setItem('voiceConfig', JSON.stringify(newConfig));
  };

  const { speak, currentSpeakerId, isSpeaking, pause, resume, cancel, setPlaybackRate, playbackRate, isPaused, error: ttsError, retry: retryTTS, isSupported: ttsSupported, voices, previewVoice, clearCache } = useTextToSpeech(voiceConfig);
  
  const audioPanelRef = useRef(null);
  const { position: audioPanelPos, onMouseDown: onAudioPanelDragStart, onTouchStart: onAudioPanelTouchStart, isDragging: isAudioPanelDragging } = useDraggable({ x: 0, y: 0 }, audioPanelRef);
  
  const [hasInteracted, setHasInteracted] = useState(true); // Default to true to bypass overlay check logic if any

  // 初始化交互检测
  useEffect(() => {
    const handleInteraction = () => {
        if (!hasInteracted) {
            setHasInteracted(true);
            // Resume context if needed, though mostly for WebAudio
            // For SpeechSynthesis, just having the interaction event is often enough
            // to allow subsequent programmatic calls.
            if (window.speechSynthesis && window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
        }
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
        window.removeEventListener('keydown', handleInteraction);
    };
  }, [hasInteracted]);

  // 自动朗读新消息
  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      
      // Generate unique signature for deduplication
      // Using timestamp + role + content length/start to be unique but robust
      const msgSignature = `${lastMsg.timestamp}-${lastMsg.role}-${lastMsg.content.length}`;
      
      // Check if this message has already been read
      if (lastMsg.role && lastMsg.content && !readMessageIdsRef.current.has(msgSignature)) {
          // Mark as read immediately to prevent double-trigger
          readMessageIdsRef.current.add(msgSignature);
          
          // Filter out some system messages if needed, or read them all
          // For now, we read everything to ensure full context
          
          // Content Integrity Check (OpenSpec Requirement)
          const hasTerminalPunctuation = /[.!?。！？]$/.test(lastMsg.content.trim());
          console.log(`[SpeechControl] Content integrity check for ${lastMsg.role}: ${hasTerminalPunctuation ? 'PASS' : 'WARNING - Incomplete Sentence'}`);
          
          setIsPreparing(true); // Start preparing state immediately
          
          speak(lastMsg.content, lastMsg.role, {
              onStart: () => {
                  setIsPreparing(false);
                  setIsStreaming(true);
                  setStreamingContent('');
                  speechStartTimeRef.current = Date.now();
              },
              onBoundary: (event) => {
                  const charIndex = event.charIndex;
                  const charLength = event.charLength || 1;
                  const endIndex = Math.min(charIndex + charLength, lastMsg.content.length);
                  const currentText = lastMsg.content.substring(0, endIndex);
                  setStreamingContent(currentText);
              },
              onEnd: () => {
                  console.log(`[TTS] Finished speaking for role: ${lastMsg.role}`);
                  setStreamingContent(lastMsg.content);
                  setIsStreaming(false);
                  setIsPreparing(false);
                  
                  // Calculate timing
                  const elapsed = Date.now() - (speechStartTimeRef.current || Date.now());
                  
                  // Smart Switching Logic:
                  // 1. Content Complete (onEnd fired)
                  // 2. 0.2s Silence Buffer (OpenSpec: Reduced to 200ms to fix delay issue)
                  const waitTime = 200;
                  
                  console.log(`[Timing] Speech finished. Duration: ${elapsed}ms. Content Complete. Waiting 200ms silence buffer before switch.`);

                  // More robust role checking (case-insensitive and partial match)
                  const r = lastMsg.role.toLowerCase();
                  if (r.includes('proponent') || r.includes('opponent') || r.includes('judge')) {
                      setTimeout(() => {
                          console.log(`[Flow] Silence Check Passed. Switching turn.`);
                          playTransitionSound();
                          socket.emit('turn_completed');
                      }, waitTime);
                  } else {
                      console.log(`[Flow] Skipping turn_completed for role: ${lastMsg.role} (not a debater)`);
                  }
              },
              onError: (e) => {
                  console.error(`[TTS] Error speaking for role: ${lastMsg.role}`, e);
                  setIsPreparing(false);
                  setIsStreaming(false);
                  setStreamingContent(lastMsg.content); // Show full text on error
                  
                  // Even on error, wait brief moment to recover
                  setTimeout(() => {
                      const r = lastMsg.role.toLowerCase();
                      if (r.includes('proponent') || r.includes('opponent') || r.includes('judge')) {
                          socket.emit('turn_completed');
                      }
                  }, 2000); // 2s recovery on error
              }
          });
          
          // No need to update timestamp ref anymore
      }
    }
  }, [messages, speak]);

  const handlePauseResume = () => {
      if (isPaused) {
          resume();
      } else {
          pause();
      }
  };

  const [showTableDesigner, setShowTableDesigner] = useState(false);
  const [previewConfig, setPreviewConfig] = useState(null);
  const [finalConfig, setFinalConfig] = useState(null);
  const [showAddAgentModal, setShowAddAgentModal] = useState(false);
  const [isStatusPanelExpanded, setIsStatusPanelExpanded] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showInitToast, setShowInitToast] = useState(false);
  const [animationEnabled, setAnimationEnabled] = useState(true);
  
  const customTopic = location.state?.customTopic;
  
  const loadDebateState = () => {
    // Disabled for strict initialization requirement
    // return null; 
    
    const savedState = localStorage.getItem('debateState');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        return {
          debateStatus: state.debateStatus || 'idle',
          currentTurn: state.currentTurn || null,
          roundCount: state.roundCount || 0,
          maxRounds: state.maxRounds || 3,
          winner: state.winner || null,
          showSummaryPhase: state.showSummaryPhase || false,
          summarySpeakers: state.summarySpeakers || { proponent: null, opponent: null },
          messages: state.messages || []
        };
      } catch (error) {
        console.error('Failed to load debate state:', error);
        return null;
      }
    }
    return null;
  };

  const saveDebateState = (state) => {
    try {
      localStorage.setItem('debateState', JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save debate state:', error);
    }
  };

  useEffect(() => {
    if (customTopic) {
      console.log('Custom debate topic received:', customTopic);
    }
  }, [customTopic]);

  const initializeClientState = () => {
      console.log('Executing System Initialization...');
      
      // 1. TTS Cache Cleanup (OpenSpec)
      if (clearCache) {
          clearCache();
      } else if (window.speechSynthesis) {
          // Fallback if clearCache not ready yet
          window.speechSynthesis.cancel();
      }
      
      // 2. Clear Local State
      setMessages([]);
      setDebateStatus('idle');
      setCurrentTurn(null);
      setRoundCount(0);
      setWinner(null);
      setShowSummaryPhase(false);
      setSummarySpeakers({ proponent: null, opponent: null });
      setStreamingContent('');
      setIsStreaming(false);
      setIsPreparing(false);
      
      // 3. Clear Persistence
      try {
          localStorage.removeItem('debateState');
      } catch (e) {
          console.warn('Failed to clear localStorage', e);
      }
      
      // 4. Reset Refs
      if (speechStartTimeRef) speechStartTimeRef.current = null;
      if (readMessageIdsRef) readMessageIdsRef.current.clear();
      
      // 5. Show Feedback
      setShowInitToast(true);
      setTimeout(() => setShowInitToast(false), 3000);
      
      // 6. Force Server Reset (OpenSpec: Reset on Entry)
      if (socket && socket.connected) {
          socket.emit('clear_messages');
      } else if (socket) {
          // If not connected yet, wait for connect event
          socket.once('connect', () => {
              socket.emit('clear_messages');
          });
      }
  };

  useEffect(() => {
    // Run initialization on mount
    initializeClientState();

    /* 
    // Disabled loadDebateState as per requirement
    const savedState = loadDebateState();
    if (savedState) {
      setDebateStatus(savedState.debateStatus);
      setCurrentTurn(savedState.currentTurn);
      setRoundCount(savedState.roundCount);
      if (savedState.maxRounds !== undefined) {
        setMaxRounds(savedState.maxRounds);
      }
      setWinner(savedState.winner);
      setShowSummaryPhase(savedState.showSummaryPhase);
      setSummarySpeakers(savedState.summarySpeakers);
      if (savedState.messages.length > 0) {
        setMessages(savedState.messages);
      }
    }
    */
  }, []);

  useEffect(() => {
    saveDebateState({
      debateStatus,
      currentTurn,
      roundCount,
      maxRounds,
      winner,
      showSummaryPhase,
      summarySpeakers,
      messages
    });
  }, [debateStatus, currentTurn, roundCount, maxRounds, winner, showSummaryPhase, summarySpeakers, messages]);

  const [hasJoined, setHasJoined] = useState(false);
  const [showJoinNotification, setShowJoinNotification] = useState(null);

  useEffect(() => {
    // 使用requestAnimationFrame确保DOM更新完成后再滚动
    const scrollToBottom = () => {
      if (chatContainerRef.current) {
        // Scroll container to bottom
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        
        // Also ensure the last element is visible
        const lastElement = chatContainerRef.current.lastElementChild;
        if (lastElement) {
            lastElement.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }
    };
    
    // 先执行一次，然后在动画帧中再执行一次，确保滚动到正确位置
    scrollToBottom();
    requestAnimationFrame(scrollToBottom);
  }, [messages, streamingContent]); // Also trigger on streaming updates

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    socket.on('participants_update', (users) => {
      console.log('Received participants update:', users);
      setGuests(users);
      // Check if current user has joined
      const currentUser = users.find(u => u.id === socket.id);
      if (currentUser && currentUser.hasJoined) {
          setHasJoined(true);
      }
    });

    socket.on('user_joined', (user) => {
        console.log('User joined:', user);
        setShowJoinNotification(`${user.name} 加入了辩论！`);
        setTimeout(() => setShowJoinNotification(null), 3000);
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('messages_cleared', () => {
      console.log('收到清空消息事件');
      setMessages([]);
      setDebateStatus('idle');
      setCurrentTurn(null);
      setRoundCount(0);
      setWinner(null);
      setShowSummaryPhase(false);
      setSummarySpeakers({ proponent: null, opponent: null });
    });

    socket.on('agent_status', ({ agent, status }) => {
      setAgentsStatus((prev) => ({ ...prev, [agent]: status }));
    });

    socket.on('debate_status', ({ status, currentTurn, round, winner, summaryPhase, summarySpeakers }) => {
        setDebateStatus(status);
        if (currentTurn) setCurrentTurn(currentTurn);
        if (round) setRoundCount(round);
        if (winner) setWinner(winner);
        if (summaryPhase) setShowSummaryPhase(summaryPhase);
        if (summarySpeakers) setSummarySpeakers(summarySpeakers);
    });

    return () => {
      socket.off('connect');
      socket.off('new_message');
      socket.off('agent_status');
      socket.off('debate_status');
      socket.off('user_joined');
      socket.off('participants_update');
      socket.off('messages_cleared');
    };
  }, [speak]);

  const handleStart = () => {
    if (debateStatus === 'running') return;
    
    // 轮次控制验证机制：确保maxRounds在有效范围内
    if (maxRounds < 3 || maxRounds > 5) {
      alert('轮次设置无效，请设置3-5轮之间的值');
      return;
    }
    
    socket.emit('start_debate');
    setDebateStatus('running');
    setCurrentTurn('proponent');
    setRoundCount(1);
    setWinner(null);
    setShowSummaryPhase(false);
    setSummarySpeakers({ proponent: null, opponent: null });
  };

  const handleNextTurn = () => {
    // 检查是否已达到最大轮次
    if (roundCount >= maxRounds) {
      alert('已达到最大轮次，辩论结束！');
      return;
    }
    
    // 实现正方与反方轮流发言机制
    let nextTurn;
    if (currentTurn === 'proponent') {
      nextTurn = 'opponent';
    } else if (currentTurn === 'opponent') {
      nextTurn = 'proponent';
    } else {
      nextTurn = 'proponent';
    }
    
    // 检查是否需要增加轮次
    if (currentTurn === 'opponent') {
      // 反方发言完毕，进入下一轮
      const newRoundCount = roundCount + 1;
      setRoundCount(newRoundCount);
      
      // 检查是否达到最大轮次
      if (newRoundCount > maxRounds) {
        alert('辩论已达到最大轮次！');
        socket.emit('stop_debate');
        setDebateStatus('stopped');
        setCurrentTurn(null);
        return;
      }
    }
    
    setCurrentTurn(nextTurn);
    socket.emit('next_turn', { currentTurn: nextTurn, roundCount: currentTurn === 'opponent' ? roundCount + 1 : roundCount });
  };

  const handleStop = () => {
    if (window.confirm('确定要结束辩论吗？')) {
        socket.emit('stop_debate');
        setDebateStatus('stopped');
    }
  };

  const handleRefreshMembers = () => {
      fetch('http://localhost:3000/api/users')
        .then(res => res.json())
        .then(data => {
            console.log('Manual refresh data:', data);
            setGuests(data.users);
        })
        .catch(err => console.error('Refresh failed:', err));
  };

  const handleLogout = () => {
      if (window.confirm('确定要退出辩论房间吗？')) {
          socket.emit('user_logout');
          socket.disconnect();
          navigate('/');
          setTimeout(() => {
              window.location.reload();
          }, 100);
      }
  };

  const handleAddAgent = (newAgent) => {
    setAddedAgents(prev => [...prev, newAgent]);
    console.log('New agent added:', newAgent);
  };

  const handleJudgeDecision = (endDebate) => {
    if (endDebate) {
      setShowSummaryPhase(true);
      setSummarySpeakers({ proponent: 'Alex', opponent: 'Sam' });
      socket.emit('enter_summary_phase', { summarySpeakers: { proponent: 'Alex', opponent: 'Sam' } });
    }
  };

  const handleFinalJudgment = (winnerName) => {
    setWinner(winnerName);
    socket.emit('final_judgment', { winner: winnerName });
  };

  const handleReconnect = () => {
    console.log('Attempting to reconnect to server...');
    if (socket.connected) {
      socket.disconnect();
    }
    socket.connect();
  };

  const playTransitionSound = () => {
      try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (!AudioContext) return;
          
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // Slide up to A5
          
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
      } catch (e) {
          console.error('Failed to play transition sound', e);
      }
  };

  const allAgents = [
    { id: 'judge', name: 'Justice', role: 'Judge', type: 'AI' },
    { id: 'proponent', name: 'Alex', role: 'Proponent', type: 'AI' },
    { id: 'opponent', name: 'Sam', role: 'Opponent', type: 'AI' },
    { id: 'observer', name: 'Observer', role: 'Observer', type: 'AI' },
    ...addedAgents
  ];

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="app-container">
      {/* Audio Control Panel */}
      <div 
        ref={audioPanelRef}
        className="audio-control-panel" 
        onMouseDown={onAudioPanelDragStart}
        onTouchStart={onAudioPanelTouchStart}
        style={{
          position: 'fixed', 
          bottom: '20px', 
          left: '20px', 
          transform: `translate(${audioPanelPos.x}px, ${audioPanelPos.y}px)`, 
          zIndex: 2000, 
          backgroundColor: 'rgba(0,0,0,0.9)', 
          padding: '8px 16px', 
          borderRadius: '30px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '15px',
          color: 'white',
          boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(5px)',
          border: '1px solid rgba(255,255,255,0.1)',
          transition: isAudioPanelDragging ? 'none' : 'all 300ms ease',
          opacity: 0.9,
          cursor: isAudioPanelDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          willChange: 'transform'
      }}>
          <div className="control-group" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{display: 'flex', gap: '10px'}}>
                  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                      <button onClick={handlePauseResume} className="icon-btn">
                          {isPaused ? '▶' : '⏸'}
                      </button>
                      <span style={{fontSize: '9px', textTransform: 'uppercase'}}>{isPaused ? '继续' : '暂停'}</span>
                  </div>
                  {/* Skip Button - Manual Turn Control */}
                  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                      <button 
                          onClick={() => {
                              console.log('[Manual] Skip button clicked');
                              cancel(); // Stop current audio
                              socket.emit('turn_completed'); // Force next turn
                          }} 
                          className="icon-btn" 
                          title="跳过当前发言"
                      >
                          ⏭️
                      </button>
                      <span style={{fontSize: '9px', textTransform: 'uppercase'}}>跳过</span>
                  </div>
              </div>
          </div>
          
          <div className="control-group" style={{display: 'none', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '15px'}}>
              <span style={{fontSize: '10px', marginLeft: '5px'}}>⚡ 语速</span>
              <input 
                  type="range" 
                  min="0.8" 
                  max="1.5" 
                  step="0.1" 
                  value={playbackRate} 
                  onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                  style={{width: '64px', accentColor: '#4CAF50'}}
              />
              <span style={{width: '30px', textAlign: 'right', fontWeight: 'bold', fontSize: '12px'}}>{playbackRate.toFixed(1)}x</span>
          </div>

          {ttsError && (
             <button onClick={retryTTS} style={{
                 background: 'red', color: 'white', border: 'none', borderRadius: '4px', padding: '2px 6px', fontSize: '10px', cursor: 'pointer'
             }} title="Retry TTS">
                 ⚠️ Retry
             </button>
          )}

          {!ttsSupported && (
            <div style={{
                backgroundColor: '#ff9800',
                color: 'white',
                padding: '5px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                marginTop: '5px',
                textAlign: 'center'
            }}>
                ⚠️ 您的浏览器不支持语音合成
            </div>
          )}
          
          <div className="current-speaker-display" style={{
              borderRadius: '15px', 
              background: currentSpeakerId ? (
                  currentSpeakerId.includes('proponent') ? 'linear-gradient(90deg, #1e3a8a, #3b82f6)' : // Blue for Proponent
                  currentSpeakerId.includes('opponent') ? 'linear-gradient(90deg, #991b1b, #ef4444)' : // Red for Opponent
                  currentSpeakerId.includes('judge') ? 'linear-gradient(90deg, #1f2937, #4b5563)' : '#333' // Black/Grey for Judge
              ) : 'transparent',
              border: currentSpeakerId ? '1px solid rgba(255,255,255,0.4)' : 'none',
              minWidth: currentSpeakerId ? '144px' : '0',
              width: currentSpeakerId ? 'auto' : '0',
              opacity: currentSpeakerId ? 1 : 0,
              padding: currentSpeakerId ? '6px 12px' : '0',
              overflow: 'hidden',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              transition: 'all 0.3s ease'
          }}>
              {currentSpeakerId ? (
                  <>
                    <span style={{fontWeight: 'bold', fontSize: '12px', letterSpacing: '1px'}}>
                        {currentSpeakerId.includes('proponent') ? '🔵 正方发言中' : 
                         currentSpeakerId.includes('opponent') ? '🔴 反方发言中' : 
                         currentSpeakerId.includes('judge') ? '⚖️ 裁判发言中' : '⚪ 系统消息'}
                    </span>
                    <div className="visualizer" style={{
                        height: '3px', 
                        width: '100%',
                        background: 'linear-gradient(90deg, transparent, #fff, transparent)', 
                        marginTop: '3px', 
                        animation: 'pulse 1s infinite',
                        borderRadius: '2px'
                    }}></div>
                  </>
              ) : null}
          </div>
      </div>

      <h1 style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0, 
        textAlign: 'center', 
        backgroundColor: 'rgba(255,255,255,0.95)', 
        padding: '15px 20px', 
        margin: 0, 
        fontSize: '1.5rem', 
        fontWeight: 'bold', 
        zIndex: 1000, 
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        wordWrap: 'break-word'
      }}>
        {customTopic || "探讨当前AI工具的发展是否有持续性？"}
      </h1>

      {showInitToast && (
        <div style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#2196F3',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            zIndex: 9999,
            animation: 'fadeInOut 3s forwards',
            fontWeight: 'bold'
        }}>
            ✨ System Initialized - Ready
        </div>
      )}

      {showJoinNotification && (
        <div style={{
            position: 'absolute',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#4CAF50',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '20px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            zIndex: 1001,
            animation: 'fadeInOut 3s forwards'
        }}>
            {showJoinNotification}
        </div>
      )}

      {/* Judge Monitor Panel Removed */}
      {/* <JudgeMonitor 
          debateStatus={debateStatus} 
          currentSpeakerId={currentSpeakerId} 
          agents={allAgents}
      /> */}

      <div className={`scene-wrapper ${isStatusPanelExpanded ? 'status-panel-expanded' : ''}`}>
        {/* <Stage2D agents={allAgents} currentSpeakerId={currentSpeakerId} /> */}
        <div style={{ flex: 1, position: 'relative', minHeight: '300px' }}>
             <Scene 
               agentsStatus={agentsStatus} 
                activeSpeakerId={currentSpeakerId}
                guests={guests} 
                customAgents={addedAgents}
                previewMode={showTableDesigner}
                previewConfig={previewConfig}
                finalConfig={finalConfig}
            />
        </div>
      </div>
      
      {showTableDesigner && (
          <TableDesignPanel 
              initialConfig={finalConfig || { numPeople: 8, shape: 'round' }}
              onPreviewChange={setPreviewConfig} 
              onClose={() => setShowTableDesigner(false)} 
              onConfirm={(config) => {
                  setFinalConfig(config);
                  console.log('Confirmed table configuration:', config);
              }}
          />
      )}

      <MemberPanel 
        guests={guests} 
        agentsStatus={agentsStatus} 
        activeSpeakerId={currentSpeakerId}
        onRefresh={handleRefreshMembers}
        onLogout={handleLogout}
        socket={socket}
        customAgents={addedAgents}
        isConnected={isConnected}
        messages={messages}
      />

      <AgentConnectionStatus 
        agentsStatus={agentsStatus}
        isConnected={isConnected}
        isExpanded={isStatusPanelExpanded}
        onToggleExpanded={() => setIsStatusPanelExpanded(!isStatusPanelExpanded)}
        onReconnect={handleReconnect}
      />

      {/* <Legend agents={allAgents} guests={guests} /> */}

      <div className="ui-overlay">
        {/* Overlay removed as requested - Audio will be enabled by 'Start Debate' click */}

        <div className="header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button 
                    onClick={() => setShowAddAgentModal(true)}
                    style={{
                        background: 'none',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '1.1rem',
                        padding: '6px 10px',
                        transition: 'all 0.2s ease'
                    }}
                    title="添加成员"
                >
                    ➕
                </button>
                <button 
                    onClick={() => setShowTableDesigner(!showTableDesigner)}
                    style={{
                        background: 'none',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '1.3rem',
                        padding: '4px 8px',
                        transition: 'all 0.2s ease'
                    }}
                    title="Table Size Calculator"
                >
                    📏
                </button>
                <button 
                    onClick={() => setAnimationEnabled(!animationEnabled)}
                    style={{
                        background: 'none',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '1.3rem',
                        padding: '4px 8px',
                        transition: 'all 0.2s ease',
                        opacity: animationEnabled ? 1 : 0.5
                    }}
                    title={animationEnabled ? "禁用跳动动画" : "启用跳动动画"}
                >
                    {animationEnabled ? '🎭' : '🚫'}
                </button>
                <button 
                    onClick={() => {
                        setMessages([]);
                        socket.emit('clear_messages');
                    }}
                    style={{
                        background: 'none',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '1.1rem',
                        padding: '6px 10px',
                        transition: 'all 0.2s ease'
                    }}
                    title="清空对话"
                >
                    🗑️
                </button>
            </div>
          </div>

          <div style={{ marginTop: '10px', marginBottom: '15px' }}>
            <div className="controls" style={{ margin: 0, display: 'flex', gap: '10px', width: '100%', marginBottom: '10px' }}>
            {debateStatus === 'idle' || debateStatus === 'stopped' ? (
                <>
                    <button className="btn start" onClick={() => {
                        // Re-initialize on manual start too if needed, but usually handled by mount
                        // Just in case user wants to restart manually from idle
                        initializeClientState();
                        handleStart();
                    }} style={{ flex: 1 }}>开始辩论</button>
                    <button 
                        className="btn stop" 
                        onClick={() => {
                            initializeClientState(); // Full reset
                            socket.emit('clear_messages');
                            socket.emit('stop_debate');
                        }}
                        style={{ flex: 1 }}
                    >
                        重新开始辩论
                    </button>
                </>
            ) : debateStatus === 'running' ? (
                <>
                    <button 
                        className="btn next" 
                        onClick={() => {
                            if (isSpeaking || isPreparing) {
                                // Manual Override Mode
                                if (window.confirm('当前正在发言中，确定要强制进入下一轮吗？')) {
                                    cancel();
                                    socket.emit('turn_completed');
                                }
                            } else {
                                handleNextTurn();
                            }
                        }}
                        style={{ 
                            flex: 1,
                            // Enable button but show visual difference
                            opacity: (isSpeaking || isPreparing) ? 0.8 : 1,
                            cursor: 'pointer',
                            border: (isSpeaking || isPreparing) ? '2px solid #FF9800' : 'none'
                        }}
                        // Disabled removed to allow manual override
                        title={isSpeaking || isPreparing ? "强制进入下一轮 (Skip)" : "进入下一轮"}
                    >
                        {(isSpeaking || isPreparing) ? "强制下一轮" : "下一轮"}
                    </button>
                    <button 
                        className="btn stop" 
                        onClick={() => {
                            initializeClientState(); // Full reset
                            socket.emit('clear_messages');
                            socket.emit('stop_debate');
                        }}
                        style={{ flex: 1 }}
                    >
                        重新开始辩论
                    </button>
                </>
            ) : showSummaryPhase ? (
                <>
                    <div style={{ marginBottom: '10px', padding: '15px', background: '#fff3e0', borderRadius: '8px', border: '2px solid #FF9800', width: '100%' }}>
                        <h3 style={{ margin: 0, color: '#FF9800' }}>总结阶段</h3>
                        <p style={{ margin: '10px 0', color: '#666' }}>
                            请正反双方各推选一名代表进行总结发言
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', width: '100%' }}>
                        <button 
                            className="btn summary" 
                            onClick={() => {
                                setSummarySpeakers(prev => ({ ...prev, proponent: 'Alex' }));
                                socket.emit('summary_speaker', { role: 'proponent', name: 'Alex' });
                            }}
                            style={{ backgroundColor: '#2196F3', flex: 1 }}
                        >
                            正方代表: Alex
                        </button>
                        <button 
                            className="btn summary" 
                            onClick={() => {
                                setSummarySpeakers(prev => ({ ...prev, opponent: 'Sam' }));
                                socket.emit('summary_speaker', { role: 'opponent', name: 'Sam' });
                            }}
                            style={{ backgroundColor: '#F44336', flex: 1 }}
                        >
                            反方代表: Sam
                        </button>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', width: '100%' }}>
                        <button 
                            className="btn finish" 
                            onClick={() => {
                                setShowSummaryPhase(false);
                                socket.emit('finish_summary');
                            }}
                            style={{ backgroundColor: '#4CAF50', flex: 1 }}
                        >
                            完成总结，进入裁决
                        </button>
                        <button 
                            className="btn stop" 
                            onClick={() => {
                                initializeClientState(); // Full reset
                                socket.emit('clear_messages');
                                socket.emit('stop_debate');
                            }}
                            style={{ flex: 1 }}
                        >
                            重新开始辩论
                        </button>
                    </div>
                </>
            ) : null}
            </div>
            
            {debateStatus === 'running' && (
                <div style={{ marginBottom: '10px', padding: '10px', background: '#f5f5f5', borderRadius: '8px', width: '100%' }}>
                    <strong>当前轮次: {roundCount}/{maxRounds}</strong>
                    <span style={{ marginLeft: '10px', color: '#666' }}>
                        {currentTurn === 'proponent' ? '正方发言中...' : currentTurn === 'opponent' ? '反方发言中...' : '等待发言...'}
                    </span>
                </div>
            )}
            
            {debateStatus === 'running' && currentTurn === 'judge' && (
                <button 
                    className="btn stop" 
                    onClick={() => handleJudgeDecision(true)}
                    style={{ backgroundColor: '#FF9800', width: '100%' }}
                >
                    结束辩论
                </button>
            )}
          </div>
        </div>

        {winner && (
            <div style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '40px 60px',
                borderRadius: '20px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                zIndex: 9999,
                textAlign: 'center',
                animation: 'winnerAnnouncement 0.5s ease-out'
            }}>
                <h2 style={{ 
                    color: 'white', 
                    margin: 0, 
                    fontSize: '2.5rem',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                }}>
                    🎉 {winner} 获胜！🎉
                </h2>
                <button 
                    onClick={() => setWinner(null)}
                    style={{
                        marginTop: '20px',
                        padding: '10px 20px',
                        background: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        color: '#667eea'
                    }}
                >
                    关闭
                </button>
            </div>
        )}

        <div style={{ 
          padding: '10px', 
          textAlign: 'center', 
          background: '#f5f5f5', 
          borderBottom: '1px solid #e0e0e0',
          flexShrink: 0
        }}>
            <button 
              onClick={() => setShowHistoryModal(true)}
              style={{
                padding: '8px 16px',
                backgroundColor: '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              📜 查看历史发言
            </button>
        </div>

        <div className="chat-panel" ref={chatContainerRef}>
          {/* 默认只显示最新的发言 */}
          {messages.length > 0 && (
            <div className={`message ${messages[messages.length - 1].role.toLowerCase()} ${(isSpeaking || isPreparing) && 
                (messages[messages.length - 1].timestamp && readMessageIdsRef.current.has(`${messages[messages.length - 1].timestamp}-${messages[messages.length - 1].role}-${messages[messages.length - 1].content.length}`))
                ? 'active-highlight' : ''}`}>
              <strong>
                {messages[messages.length - 1].name} 
                <span style={{fontSize: '0.7em', opacity: 0.7}}>({messages[messages.length - 1].role})</span>
                {(isSpeaking || isPreparing) && 
                  (messages[messages.length - 1].timestamp && readMessageIdsRef.current.has(`${messages[messages.length - 1].timestamp}-${messages[messages.length - 1].role}-${messages[messages.length - 1].content.length}`)) && (
                    <span className="speaking-icon">🔊</span>
                )}
              </strong>
              <span style={{ fontSize: '0.8em', color: '#999', marginLeft: '10px' }}>
                  {formatTimestamp(messages[messages.length - 1].timestamp)}
              </span>
              <p>
                {((isStreaming || isPreparing) && 
                  (messages[messages.length - 1].timestamp && readMessageIdsRef.current.has(`${messages[messages.length - 1].timestamp}-${messages[messages.length - 1].role}-${messages[messages.length - 1].content.length}`))
                ) 
                    ? (
                        <>
                            {streamingContent}
                            {(isStreaming || isPreparing) && <span style={{animation: 'blink 1s step-end infinite', marginLeft: '2px'}}>|</span>}
                            {isPreparing && <span style={{fontSize: '0.8em', color: '#999', marginLeft: '5px'}}>(Loading audio...)</span>}
                        </>
                      )
                    : messages[messages.length - 1].content}
              </p>
            </div>
          )}

          {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>
                  <p>等待辩论开始...</p>
              </div>
          )}
        </div>
      </div>

      {/* 历史发言记录弹出框 */}
      {showHistoryModal && (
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
            maxWidth: '90%',
            maxHeight: '90%',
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
              <h3 style={{ margin: 0, color: '#333' }}>
                📜 辩论历史记录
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
            
            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {messages.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic' }}>
                  暂无历史发言记录
                </p>
              ) : (
                messages.map((msg, index) => (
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
                        color: msg.role === 'Proponent' ? '#2196F3' : 
                               msg.role === 'Opponent' ? '#F44336' : 
                               msg.role === 'Judge' ? '#9C27B0' : 
                               msg.role === 'System' ? '#FF9800' : '#4CAF50'
                      }}>
                        {msg.name} ({msg.role})
                      </span>
                      <span>{formatTimestamp(msg.timestamp)}</span>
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

      <AddAgentModal 
        isOpen={showAddAgentModal} 
        onClose={() => setShowAddAgentModal(false)}
        onAdd={handleAddAgent}
      />
      
      {/* Voice Config Panel Hidden/Removed */}
      {/* <VoiceConfigPanel 
        isOpen={showVoiceConfig}
        onClose={() => setShowVoiceConfig(false)}
        currentConfig={voiceConfig}
        onSave={handleSaveVoiceConfig}
        availableVoices={voices}
        onPreview={previewVoice}
      /> */}
    </div>
  );
}