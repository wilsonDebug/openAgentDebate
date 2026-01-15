import { useState, useEffect, useRef, useCallback } from 'react';

export const useTextToSpeech = (customVoiceConfig = null) => {
  const [voices, setVoices] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSpeakerId, setCurrentSpeakerId] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1.5); // Global speed multiplier
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(true);
  
  // Ref for custom config to avoid dependency cycles
  const customConfigRef = useRef(customVoiceConfig);

  useEffect(() => {
    customConfigRef.current = customVoiceConfig;
  }, [customVoiceConfig]);
  
  const queueRef = useRef([]);
  const synth = window.speechSynthesis;
  const timeoutRef = useRef(null);
  const keepAliveIntervalRef = useRef(null);

  useEffect(() => {
    if (!window.speechSynthesis) {
        setIsSupported(false);
        setError('Browser does not support Speech Synthesis API');
    }
  }, []);

  // Load voices
  useEffect(() => {
    const updateVoices = () => {
      const availableVoices = synth.getVoices();
      setVoices(availableVoices);
      console.log('Loaded voices:', availableVoices.length, availableVoices.map(v => v.name));
    };

    updateVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = updateVoices;
    }
  }, []);

  // Map roles to specific voices and characteristics
  const getVoiceConfig = useCallback((role) => {
    // Priority: Custom Config > Heuristic Logic
    const r = (role || '').toLowerCase();
    
    // Determine key for custom config
    let configKey = null;
    if (r.includes('judge') || r.includes('裁判')) configKey = 'judge';
    else if (r.includes('proponent') || r.includes('支持方') || r.includes('正方')) configKey = 'proponent';
    else if (r.includes('opponent') || r.includes('反方')) configKey = 'opponent';

    if (configKey && customConfigRef.current && customConfigRef.current[configKey]) {
        const conf = customConfigRef.current[configKey];
        // Try to find voice by URI first, then fallback
        let customVoice = voices.find(v => v.voiceURI === conf.voiceURI);
        if (!customVoice) {
              // Fallback logic if URI not valid (e.g. different browser)
              // Try to find a voice matching the preset gender if specified, otherwise default to Male preference
               const targetGender = conf.gender || 'male';
               const genderKeywords = targetGender === 'male' 
                   ? ['Male', 'Man', 'David', 'Kangkang', 'Yunyang'] 
                   : ['Female', 'Woman', 'Xiaoxiao', 'Huihui', 'Yaoyao'];
               
               customVoice = voices.find(v => 
                  (v.lang.includes('zh') || v.lang.includes('CN')) && 
                  genderKeywords.some(k => v.name.includes(k))
              );
              
              // Final fallback
              if (!customVoice) {
                  customVoice = voices.find(v => v.lang.includes('zh') || v.lang.includes('CN')) || voices[0];
              }
         }
        return {
            voice: customVoice,
            pitch: conf.pitch || 1.0,
            baseRate: conf.rate || 1.0
        };
    }

    // Default Fallback Logic
    if (voices.length === 0) return { voice: null, pitch: 1.0, rate: 1.0 };
    
    // Global Fallback (No config found) -> Prefer Male
    let voice = voices.find(v => (v.lang.includes('zh') || v.lang.includes('CN')) && (v.name.includes('Male') || v.name.includes('Man') || v.name.includes('Kangkang') || v.name.includes('Yunyang')));
    if (!voice) voice = voices.find(v => v.lang.includes('zh') || v.lang.includes('CN')) || voices[0];

    return { voice, pitch: 1.0, baseRate: 1.0 };
  }, [voices]);

  const processQueue = useCallback(() => {
    if (queueRef.current.length === 0) {
      setIsSpeaking(false);
      setCurrentSpeakerId(null);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    if (synth.speaking && !synth.paused) {
      return; 
    }
    
    // If paused, do nothing (wait for resume)
    if (synth.paused) return;

    const item = queueRef.current[0];
    const { text, agentId, options } = item;
    
    // Config voice
    const { voice, pitch, baseRate } = getVoiceConfig(agentId || 'unknown');
    
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.pitch = pitch;
    utterance.rate = baseRate * playbackRate; // Combine base rate with global speed control

    console.log(`[TTS] Speaking: "${text.substring(0, 20)}..." | Role: ${agentId} | Voice: ${voice ? voice.name : 'Default'} | Rate: ${utterance.rate}`);

    if (options?.onBoundary) {
        utterance.onboundary = (event) => {
            options.onBoundary(event);
        };
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setError(null);
      setCurrentSpeakerId(agentId);
      if (options?.onStart) options.onStart();

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      // Safety timeout
      timeoutRef.current = setTimeout(() => {
          console.warn('Speaking timeout forced reset');
          synth.cancel();
          queueRef.current.shift();
          processQueue();
      }, 60000);
    };

    utterance.onend = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (options?.onEnd) options.onEnd();
      
      queueRef.current.shift(); // Remove finished item
      setIsSpeaking(false);
      setCurrentSpeakerId(null);
      processQueue(); // Process next
    };

    utterance.onerror = (e) => {
      console.error('TTS Error:', e);
      setError(e.error || 'Unknown TTS Error');
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      // Do NOT shift queue on error if we want to allow retry.
      // But if we want auto-skip, we shift.
      // Let's keep the item in queue for retry, but stop speaking.
      setIsSpeaking(false);
      setCurrentSpeakerId(null);
      // We don't call processQueue() automatically on error if we want manual retry
      // But maybe we should just flag error and let user decide.
      // If we don't shift, the item remains at head.
    };

    synth.speak(utterance);
    
  }, [getVoiceConfig, playbackRate]);

  // Effect to trigger processing when queue changes or playbackRate changes
  
  const cancel = useCallback(() => {
    synth.cancel();
    queueRef.current = [];
    setIsSpeaking(false);
    setCurrentSpeakerId(null);
    setIsPaused(false);
    if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
    }
    if (keepAliveIntervalRef.current) {
        clearInterval(keepAliveIntervalRef.current);
        keepAliveIntervalRef.current = null;
    }
  }, []);

  // OpenSpec: Cache Cleanup and Resource Management
  const clearCache = useCallback(() => {
      console.log('[TTS] Executing cache cleanup and resource release...');
      
      // 1. Force stop all audio
      if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
      }
      
      // 2. Clear queues and state
      queueRef.current = [];
      setIsSpeaking(false);
      setCurrentSpeakerId(null);
      setIsPaused(false);
      
      // 3. Clear timers
      if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
      }
      if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
      }
      
      // 4. Force garbage collection hint (though JS is managed)
      // We can't force GC, but clearing refs helps.
      
      console.log('[TTS] Cache and resources cleared.');
  }, []);

  const speak = useCallback((text, role, options = {}) => {
    const { onStart, onEnd, onError, onBoundary, pitch, rate, volume } = options;

    // If no text, just call onEnd immediately (with delay for consistency)
    if (!text) {
        if (typeof onEnd === 'function') setTimeout(onEnd, 5000); // 5s delay for empty text to simulate turn
        return;
    }

    // Cancel any previous speech
    cancel();

    // Use Web Speech API
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Apply config
      const voiceConfig = getVoiceConfig(role);
      if (voiceConfig.voice) utterance.voice = voiceConfig.voice;
      utterance.pitch = pitch || voiceConfig.pitch || 1.0;
      utterance.rate = (rate || voiceConfig.baseRate || 1.0) * playbackRate; // Apply global playback rate
      utterance.volume = volume || 1.0;

      if (typeof onBoundary === 'function') {
        utterance.onboundary = onBoundary;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setCurrentSpeakerId(role); // Use role as ID or map it if needed
        if (typeof onStart === 'function') onStart();
        
        // Keep-alive mechanism for Chrome bug (pauses after ~15s)
        if (keepAliveIntervalRef.current) clearInterval(keepAliveIntervalRef.current);
        keepAliveIntervalRef.current = setInterval(() => {
            if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
                window.speechSynthesis.pause();
                window.speechSynthesis.resume();
            }
        }, 10000); // Trigger every 10s
      };

      utterance.onend = () => {
        if (keepAliveIntervalRef.current) {
            clearInterval(keepAliveIntervalRef.current);
            keepAliveIntervalRef.current = null;
        }
        setIsSpeaking(false);
        setCurrentSpeakerId(null);
        // Callback immediately - timing control moved to DebatePage
        if (typeof onEnd === 'function') onEnd();
      };

      utterance.onerror = (e) => {
        if (keepAliveIntervalRef.current) {
            clearInterval(keepAliveIntervalRef.current);
            keepAliveIntervalRef.current = null;
        }

        // Ignore interruption errors caused by cancel() or new speech
        if (e.error === 'interrupted' || e.error === 'canceled') {
            console.log('[TTS] Speech interrupted/canceled (normal operation)');
            setIsSpeaking(false);
            setCurrentSpeakerId(null);
            return;
        }

        console.error('TTS Error:', e);
        setIsSpeaking(false);
        setCurrentSpeakerId(null);
        if (typeof onError === 'function') onError(e);
        // Callback immediately on error too
        if (typeof onEnd === 'function') onEnd();
      };

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Web Speech API not supported');
      if (typeof onError === 'function') onError(new Error('Web Speech API not supported'));
      // Fallback auto-advance
      setTimeout(() => {
          if (typeof onEnd === 'function') onEnd();
      }, 500);
    }
  }, [cancel, getVoiceConfig, playbackRate]);

  const retry = useCallback(() => {
    if (error) {
        setError(null);
        processQueue();
    } else if (queueRef.current.length > 0 && !synth.speaking) {
        // If no error but stuck
        processQueue();
    }
  }, [error, processQueue]);

  const pause = useCallback(() => {
    synth.pause();
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    synth.resume();
    setIsPaused(false);
    if (!synth.speaking && queueRef.current.length > 0) {
        processQueue();
    }
  }, [processQueue]);

  const previewVoice = useCallback((config, role, onEndCallback) => {
    // Cancel current
    synth.cancel();
    
    const text = role === 'judge' ? "现在开庭。我是裁判。" 
               : role === 'proponent' ? "我方认为，AI发展势不可挡。" 
               : "我方对此表示强烈反对。";
               
    let voice = voices.find(v => v.voiceURI === config.voiceURI);
    if (!voice) voice = voices.find(v => v.lang.includes('zh')) || voices[0];
    
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.pitch = config.pitch;
    utterance.rate = config.rate; 
    
    utterance.onend = () => {
      if (onEndCallback) onEndCallback();
    };
    
    synth.speak(utterance);
  }, [voices]);

  return { 
    speak, 
    pause, 
    resume, 
    cancel, 
    isSpeaking, 
    currentSpeakerId, 
    setPlaybackRate, 
    playbackRate,
    isPaused,
    error,
    retry,
    isSupported,
    voices, 
    previewVoice,
    clearCache // Export clearCache
  };
};
