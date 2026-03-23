import React, { useState, useEffect, useRef, useCallback } from 'react';

const VoiceAssistantModal = ({ onClose, onFinalTranscript, language, t }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  const handleStart = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  }, [isListening]);

  const handleStop = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  useEffect(() => {
    // Auto-start on mount
    const timer = setTimeout(() => {
      handleStart();
    }, 100);
    return () => clearTimeout(timer);
  }, [handleStart]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language || 'en-IN';

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(prev => prev + (prev ? ' ' : '') + finalTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language]);

  const handleComplete = () => {
    handleStop();
    if (transcript.trim()) {
      onFinalTranscript(transcript);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
      display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
      padding: '2rem'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '600px', width: '100%', padding: '3rem', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem',
        boxShadow: '0 0 40px rgba(139, 92, 246, 0.2)', position: 'relative'
      }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem' }}>{t('voice_assistant_title')}</h2>
        
        <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {isListening && <div className="voice-wave"></div>}
          <button 
            onClick={isListening ? handleStop : handleStart}
            style={{
              width: '100px', height: '100px', borderRadius: '50%',
              background: isListening ? '#ef4444' : 'var(--primary)',
              border: 'none', color: 'white', cursor: 'pointer',
              zIndex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center',
              boxShadow: '0 10px 25px rgba(0,0,0,0.4)', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            {isListening ? (
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="6" y="6" width="12" height="12"></rect></svg>
            ) : (
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
            )}
          </button>
        </div>

        <div style={{ minHeight: '120px', width: '100%', padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '16px', border: '1px solid var(--border-color)', color: 'var(--text-primary)', textAlign: 'left' }}>
          <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('voice_transcript')}</div>
          <p style={{ margin: 0, fontSize: '1.1rem', lineHeight: 1.6, color: transcript ? 'var(--text-primary)' : 'rgba(255,255,255,0.2)' }}>
            {transcript || (isListening ? t('voice_listening') : t('voice_start'))}
          </p>
        </div>

        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}>
          {t('voice_hint')}
        </div>

        <div style={{ width: '100%', display: 'flex', gap: '1rem' }}>
          <button className="btn primary" onClick={handleComplete} disabled={!transcript.trim()} style={{ flex: 2, padding: '1rem', fontSize: '1.1rem' }}>
            {t('voice_stop')}
          </button>
          <button className="btn" onClick={() => setTranscript('')} disabled={!transcript} style={{ flex: 1 }}>
            {t('reset')}
          </button>
        </div>
      </div>

      <style>{`
        .voice-wave {
          position: absolute;
          width: 100%;
          height: 100%;
          background: var(--primary);
          border-radius: 50%;
          opacity: 0.4;
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceAssistantModal;
