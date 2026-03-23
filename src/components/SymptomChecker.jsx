import React, { useState, useEffect, useRef } from 'react';
import VoiceAssistantModal from './VoiceAssistantModal';

const LANGUAGES = [
  { code: 'en-IN', name: 'English (In)' },
  { code: 'hi-IN', name: 'Hindi (हिंदी)' },
  { code: 'bn-IN', name: 'Bengali (বাংলা)' },
  { code: 'te-IN', name: 'Telugu (తెలుగు)' },
  { code: 'mr-IN', name: 'Marathi (मরাঠী)' },
  { code: 'ta-IN', name: 'Tamil (தமிழ்)' },
  { code: 'gu-IN', name: 'Gujarati (ગુજરાતી)' },
  { code: 'kn-IN', name: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml-IN', name: 'Malayalam (മലയാളം)' },
  { code: 'pa-IN', name: 'Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'es-ES', name: 'Español' }
];

const UI_TO_BCP47 = {
  'en': 'en-IN',
  'hi': 'hi-IN',
  'bn': 'bn-IN',
  'es': 'es-ES'
};

const SymptomChecker = ({ onSubmit, isProcessing, t, currentLanguage }) => {
  const INITIAL_LANG = UI_TO_BCP47[currentLanguage] || 'en-IN';
  const [symptoms, setSymptoms] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState(INITIAL_LANG);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const recognitionRef = useRef(null);

  // Sync language when currentLanguage prop changes
  useEffect(() => {
    const targetLang = UI_TO_BCP47[currentLanguage];
    if (targetLang && language !== targetLang) {
      setLanguage(targetLang);
    }
  }, [currentLanguage]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setSymptoms(prev => prev + (prev ? ' ' : '') + finalTranscript.trim());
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

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (!recognitionRef.current) {
        alert("Speech recognition is not supported in your browser.");
        return;
      }
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (symptoms.trim() && !isProcessing) {
      if (isListening) toggleListening();
      onSubmit(symptoms);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>{t('symptoms')}</h2>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <p style={{ color: 'var(--text-secondary)', margin: 0, flex: 1 }}>
          {t('symptom_placeholder')}
        </p>
        <button 
          type="button" 
          onClick={() => setShowVoiceAssistant(true)}
          className="btn" 
          style={{ 
            borderColor: 'var(--primary)', color: 'var(--primary)', 
            display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem',
            marginLeft: '1rem', flexShrink: 0
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          {t('voice_assistant_title')}
        </button>
      </div>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.75rem' }}>
          <div 
            className="lang-selector-wrapper"
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              background: 'var(--bg-glass)',
              border: '1px solid var(--border-color)',
              borderRadius: '20px',
              padding: '6px 14px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease',
              opacity: isListening ? 0.6 : 1,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-secondary)', marginRight: '6px' }}><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isListening}
              style={{ 
                appearance: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: '500',
                outline: 'none',
                cursor: isListening ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                paddingRight: '20px',
                margin: 0
              }}
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code} style={{ color: '#000' }}>
                  {lang.name}
                </option>
              ))}
            </select>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-secondary)', position: 'absolute', right: '12px', pointerEvents: 'none' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
          </div>
        </div>
        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', marginBottom: '1.5rem' }}>
          <textarea
            className="input-field"
            style={{ flex: 1, resize: 'none', fontFamily: 'inherit', paddingBottom: '3.5rem' }}
            placeholder={t('symptom_placeholder')}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            disabled={isProcessing}
          />
          <button
            type="button"
            onClick={toggleListening}
            style={{
              position: 'absolute',
              bottom: '1rem',
              right: '1rem',
              background: isListening ? '#ef4444' : 'var(--bg-glass)',
              border: '1px solid var(--border-color)',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: isListening ? '#fff' : 'var(--text-primary)',
              transition: 'all 0.2s ease',
              animation: isListening ? 'pulse 1.5s infinite' : 'none',
              zIndex: 10
            }}
            title={isListening ? "Stop listening" : "Start voice typing"}
          >
            {isListening ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>
            )}
          </button>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            type="submit" 
            className="btn primary" 
            disabled={!symptoms.trim() || isProcessing}
            style={{ opacity: (!symptoms.trim() || isProcessing) ? 0.5 : 1, cursor: (!symptoms.trim() || isProcessing) ? 'not-allowed' : 'pointer' }}
          >
            {isProcessing ? t('scanning') : t('analyze')}
          </button>
        </div>
      </form>
      
      {showVoiceAssistant && (
        <VoiceAssistantModal 
          onClose={() => setShowVoiceAssistant(false)} 
          language={language} 
          t={t} 
          onFinalTranscript={(text) => {
            setSymptoms(prev => prev + (prev ? ' ' : '') + text);
            setShowVoiceAssistant(false);
          }}
        />
      )}

      <style>{`
        .lang-selector-wrapper:hover {
          filter: brightness(1.1);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
    </div>
  );
};

export default SymptomChecker;
