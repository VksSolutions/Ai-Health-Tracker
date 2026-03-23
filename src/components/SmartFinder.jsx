import React, { useState } from 'react';
import GenericMedicineFinder from './GenericMedicineFinder';
import DoctorFinder from './DoctorFinder';

const SmartFinder = ({ t, language, setCurrentView }) => {
  const [activeTab, setActiveTab] = useState('medicine'); // 'medicine' or 'doctor'

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'rgba(255,255,255,0.05)', padding: '0.4rem', borderRadius: '14px', width: 'fit-content' }}>
          <button 
            onClick={() => setActiveTab('medicine')}
            style={{ 
              padding: '0.75rem 1.5rem', borderRadius: '10px', border: 'none',
              background: activeTab === 'medicine' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'medicine' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600
            }}
          >
            {t('generic_finder')}
          </button>
          <button 
            onClick={() => setActiveTab('doctor')}
            style={{ 
              padding: '0.75rem 1.5rem', borderRadius: '10px', border: 'none',
              background: activeTab === 'doctor' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'doctor' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600
            }}
          >
            {t('finder')}
          </button>
        </div>

        {activeTab === 'medicine' ? (
          <GenericMedicineFinder t={t} language={language} setCurrentView={setCurrentView} embedded={true} />
        ) : (
          <DoctorFinder t={t} embedded={true} />
        )}
      </div>
    </div>
  );
};

export default SmartFinder;
