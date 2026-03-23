import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const MedicalProfile = ({ user, setTheme, currentTheme, setLanguage, currentLanguage, t }) => {
  const [profile, setProfile] = useState({ 
    age: '', 
    gender: '', 
    allergies: '', 
    conditions: '',
    theme: currentTheme || 'theme-dark',
    language: currentLanguage || 'en',
    profilePic: null 
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!db) {
        setLoading(false);
        setMessage("Database not configured in .env.local");
        return;
      }
      try {
        const docRef = doc(db, 'users', user.uid, 'profile', 'data');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile(prev => ({ ...prev, ...data }));
          if (data.theme) setTheme(data.theme);
          if (data.language) setLanguage(data.language);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user, setTheme, setLanguage]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 200; // Small for profile pic
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        setProfile(prev => ({ ...prev, profilePic: base64 }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleLanguageChange = (newLang) => {
    setProfile(prev => ({ ...prev, language: newLang }));
    setLanguage(newLang);
  };

  const handleThemeChange = (newTheme) => {
    setProfile(prev => ({ ...prev, theme: newTheme }));
    setTheme(newTheme);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setMessage('');
    try {
      await setDoc(doc(db, 'users', user.uid, 'profile', 'data'), profile);
      setMessage('Profile saved successfully! This context will enhance your future AI diagnoses.');
    } catch (err) {
      console.error("Error saving profile:", err);
      setMessage('Failed to save profile. Please check your DB rules or connection.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ 
      padding: '2rem 0', 
      margin: '0 auto', 
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem'
    }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>Medical Profile</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Save your physical attributes and history here. NeuroDiagnostix AI will automatically consider this information during every analysis for hyper-personalized accuracy.
          </p>
        </div>

        {message && (
          <div style={{ background: message.includes('Failed') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: message.includes('Failed') ? '#fca5a5' : '#6ee7b7', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: `1px solid ${message.includes('Failed') ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}` }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* PROFILE PICTURE */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', padding: '1.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid var(--primary)', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {profile.profilePic || user?.photoURL ? (
                  <img src={profile.profilePic || user.photoURL} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                )}
              </div>
              <label htmlFor="pic-upload" style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--primary)', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
              </label>
              <input id="pic-upload" type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </div>
            <div>
              <h4 style={{ color: 'var(--text-primary)', margin: '0 0 0.25rem 0' }}>{t('medical_profile')}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: 0 }}>Upload a custom photo to represent your health profile.</p>
            </div>
          </div>

          {/* LANGUAGE SELECTION */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.875rem', fontWeight: 600 }}>{t('language')}</label>
            <div style={{ position: 'relative', maxWidth: '300px' }}>
              <select 
                value={profile.language} 
                onChange={e => handleLanguageChange(e.target.value)}
                className="input-field"
                style={{ 
                  appearance: 'none',
                  paddingRight: '2.5rem',
                  background: 'rgba(0,0,0,0.4)',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                <option value="en">🇺🇸 English</option>
                <option value="hi">🇮🇳 हिन्दी (Hindi)</option>
                <option value="bn">🇮🇳 বাংলা (Bengali)</option>
                <option value="es">🇪🇸 Español</option>
              </select>
              <div style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--primary)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"></path></svg>
              </div>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.5rem' }}>Changes will update the interface instantly across all sections.</p>
          </div>

          {/* THEME SELECTION */}
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600 }}>{t('theme')}</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
              {[
                { id: 'theme-dark', name: 'Deep Slate', colors: ['#0f172a', '#8b5cf6'] },
                { id: 'theme-light', name: 'GitHub Theme', colors: ['#0d1117', '#58a6ff'] },
                { id: 'theme-aurora', name: 'Cyber Aurora', colors: ['#0d0d1a', '#d946ef'] }
              ].map(t => (
                <div 
                  key={t.id} 
                  onClick={() => handleThemeChange(t.id)}
                  style={{ 
                    cursor: 'pointer', padding: '1.25rem 1rem', borderRadius: '12px', border: `2px solid ${profile.theme === t.id ? 'var(--primary)' : 'var(--border-color)'}`,
                    background: t.colors[0], textAlign: 'center', transition: 'all 0.2s ease', position: 'relative', overflow: 'hidden',
                    boxShadow: profile.theme === t.id ? '0 0 15px rgba(139, 92, 246, 0.3)' : 'none'
                  }}
                >
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: t.colors[1], margin: '0 auto 0.5rem auto', boxShadow: '0 0 10px rgba(0,0,0,0.5)' }} />
                  <span style={{ color: t.id === 'theme-light' ? '#334155' : 'white', fontSize: '0.85rem', fontWeight: 600 }}>{t.name}</span>
                  {profile.theme === t.id && (
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--primary)', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>{t('age')}</label>
              <input type="number" value={profile.age} onChange={e => setProfile({...profile, age: e.target.value})} placeholder="e.g. 34" className="input-field" style={{ background: 'rgba(0,0,0,0.3)' }} />
            </div>
            <div>
              <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>{t('gender')}</label>
              <select value={profile.gender} onChange={e => setProfile({...profile, gender: e.target.value})} className="input-field" style={{ background: 'rgba(0,0,0,0.3)', appearance: 'none' }}>
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>{t('allergies')}</label>
            <textarea value={profile.allergies} onChange={e => setProfile({...profile, allergies: e.target.value})} placeholder="e.g. Penicillin, Peanuts..." rows="3" className="input-field" style={{ background: 'rgba(0,0,0,0.3)', resize: 'vertical' }} />
          </div>

          <div>
            <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>{t('conditions')}</label>
            <textarea value={profile.conditions} onChange={e => setProfile({...profile, conditions: e.target.value})} placeholder="e.g. Type 2 Diabetes, Hypertension..." rows="4" className="input-field" style={{ background: 'rgba(0,0,0,0.3)', resize: 'vertical' }} />
          </div>

          <button type="submit" disabled={saving} className="btn primary" style={{ alignSelf: 'flex-start', padding: '0.75rem 3rem', marginTop: '1rem' }}>
            {saving ? t('saving') : t('save_profile')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MedicalProfile;
