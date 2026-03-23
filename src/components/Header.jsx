import React from 'react';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

const Header = ({ user, currentView, setCurrentView, showSOS, setShowSOS, t }) => {
  const [profilePic, setProfilePic] = React.useState(null);

  React.useEffect(() => {
    if (!db || !user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid, 'profile', 'data'), (doc) => {
      if (doc.exists()) {
        setProfilePic(doc.data().profilePic);
      }
    });
    return () => unsub();
  }, [user]);

  const handleLogout = async () => {
    try {
      if (auth) await signOut(auth);
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  return (
    <header className="glass-panel" style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '1rem 2rem', 
      marginBottom: '1rem',
      borderRadius: '20px',
      flexShrink: 0,
      background: 'rgba(13, 17, 23, 0.8)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          borderRadius: '10px', 
          background: 'var(--primary)', 
          display: 'flex', justifyContent: 'center', alignItems: 'center', 
          color: 'white', fontWeight: 'bold', fontSize: '1.25rem' 
        }}>
          N
        </div>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '1.5rem', margin: 0 }}>NeuroDiagnostix</h1>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '2rem' }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Main</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', textTransform: 'capitalize' }}>{currentView}</span>
      </div>
 
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: 600 }}>{user?.displayName || 'Patient'}</div>
          </div>
          <button 
            onClick={() => setCurrentView('profile')}
            style={{ 
              width: '42px', height: '42px', borderRadius: '50%', border: '2px solid var(--primary)', 
              overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
              cursor: 'pointer', background: 'var(--bg-glass)', transition: 'all 0.2s'
            }}
            title="My Profile"
          >
            {profilePic || user?.photoURL ? (
              <img src={profilePic || user.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            )}
          </button>
        </div>
        
        <button 
          onClick={handleLogout}
          style={{ 
            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', 
            padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.4rem', transition: 'all 0.2s'
          }}
          onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; }}
          onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
          title="Sign Out"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          Logout
        </button>

        <button 
          onClick={() => setShowSOS(true)}
          style={{
            background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1.25rem',
            borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem',
            boxShadow: '0 0 15px rgba(239, 68, 68, 0.4)', animation: 'pulse 2s infinite'
          }}
        >
          {t('sos_button')}
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { transform: scale(1.05); box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
    </header>
  );
};

export default Header;
