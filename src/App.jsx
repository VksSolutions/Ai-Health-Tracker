import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Footer from './components/Footer';
import Login from './components/Login';
import MedicalProfile from './components/MedicalProfile';
import MedicalHistory from './components/MedicalHistory';
import DoctorFinder from './components/DoctorFinder';
import MedicineReminders from './components/MedicineReminders';
import HealthAnalytics from './components/HealthAnalytics';
import CommunityHub from './components/CommunityHub';
import Sidebar from './components/Sidebar';
import FamilyProfiles from './components/FamilyProfiles';
import StockTracker from './components/StockTracker';
import NutritionPlanner from './components/NutritionPlanner';
import ReportInterpreter from './components/ReportInterpreter';
import GenericMedicineFinder from './components/GenericMedicineFinder';
import CommunityConnect from './components/CommunityConnect';
import FirstAidAssistant from './components/FirstAidAssistant';
import SmartFinder from './components/SmartFinder';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getTranslation } from './utils/translations';

function App() {
  const [user, setUser] = useState(undefined);
  const [currentView, setCurrentView] = useState('dashboard');
  const [theme, setTheme] = useState('theme-dark');
  const [language, setLanguage] = useState('en');
  const [showSOS, setShowSOS] = useState(false);
  const [activeProfile, setActiveProfile] = useState('self');
  const [activeProfileName, setActiveProfileName] = useState('Primary');

  const t = (key) => getTranslation(language, key);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && db) {
        // Load user theme and language preference from Firestore
        getDoc(doc(db, 'users', currentUser.uid, 'profile', 'data')).then(docSnap => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.theme) setTheme(data.theme);
            if (data.language) setLanguage(data.language);
          }
        });
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Apply theme class to body for background persistence
    document.body.className = theme || 'theme-dark';
  }, [theme]);

  if (user === undefined) {
    return (
      <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  if (user === null) {
    return <Login />;
  }

  return (
    <div className="animate-fade-in" style={{ height: '100vh', width: '100vw', display: 'flex', overflow: 'hidden', color: 'var(--text-primary)' }}>
      <Sidebar activeProfile={activeProfile} activeProfileName={activeProfileName} setCurrentView={(view) => { setCurrentView(view); setShowSOS(false); }} t={t} />
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', padding: '1.5rem 1.5rem 1.5rem 0' }}>
        <Header user={user} currentView={currentView} setCurrentView={setCurrentView} showSOS={showSOS} setShowSOS={setShowSOS} t={t} />
        <main style={{ flex: 1, overflowY: 'auto', minHeight: 0, paddingRight: '0.5rem' }}>
          {currentView === 'dashboard' && <Dashboard user={user} activeProfile={activeProfile} activeProfileName={activeProfileName} t={t} language={language} />}
          {currentView === 'profile' && <MedicalProfile user={user} setTheme={setTheme} currentTheme={theme} setLanguage={setLanguage} currentLanguage={language} t={t} />}
          {currentView === 'family' && <FamilyProfiles user={user} activeProfile={activeProfile} setActiveProfile={setActiveProfile} setActiveProfileName={setActiveProfileName} t={t} />}
          {currentView === 'history' && <MedicalHistory user={user} activeProfile={activeProfile} t={t} />}
          {currentView === 'reminders' && <MedicineReminders user={user} activeProfile={activeProfile} t={t} />}
          {currentView === 'analytics' && <HealthAnalytics user={user} activeProfile={activeProfile} t={t} />}
          {currentView === 'community' && <CommunityHub user={user} t={t} />}
          {currentView === 'stock' && <StockTracker user={user} t={t} />}
          {currentView === 'nutrition' && <NutritionPlanner t={t} language={language} />}
          {currentView === 'search' && <SmartFinder t={t} language={language} setCurrentView={setCurrentView} />}
          {currentView === 'report' && <ReportInterpreter t={t} language={language} />}
          {currentView === 'firstaid' && <FirstAidAssistant t={t} />}
        </main>
        <Footer t={t} />
      </div>

      {showSOS && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
          <div className="glass-panel animate-fade-in" style={{ maxWidth: '500px', width: '100%', padding: '3.5rem', textAlign: 'center', borderColor: '#ef4444', position: 'relative', zIndex: 10000 }}>
            <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', cursor: 'pointer' }} onClick={() => setShowSOS(false)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </div>
            <h2 style={{ color: '#ef4444', fontSize: '2.5rem', marginBottom: '1.5rem' }}>{t('sos_title')}</h2>
            <p style={{ color: 'white', fontSize: '1.1rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>{t('sos_desc')}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
              <a href="tel:102" style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '12px', color: 'white', textDecoration: 'none', fontWeight: 600, border: '1px solid rgba(239, 68, 68, 0.5)' }}>🚑 Ambulance: 102</a>
              <a href="tel:108" style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '12px', color: 'white', textDecoration: 'none', fontWeight: 600, border: '1px solid rgba(239, 68, 68, 0.5)' }}>🚨 Emergency: 108</a>
            </div>
            <button className="btn" onClick={() => setShowSOS(false)} style={{ color: 'var(--text-secondary)' }}>Dismiss</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
