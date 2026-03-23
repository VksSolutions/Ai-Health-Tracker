import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const FamilyProfiles = ({ user, activeProfile, setActiveProfile, setActiveProfileName, t }) => {
  const [members, setMembers] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'Male', relationship: 'Child' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !user) return;
    const q = query(collection(db, 'users', user.uid, 'profiles'));
    const unsub = onSnapshot(q, (snapshot) => {
      const profileList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Ensure "Self" is always there if not explicitly in DB
      const hasSelf = profileList.some(p => p.id === 'self');
      if (!hasSelf) {
        setMembers([{ id: 'self', name: user.displayName || 'Self', relationship: 'Primary' }, ...profileList]);
      } else {
        setMembers(profileList);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !db || !user) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'profiles'), {
        ...formData,
        createdAt: serverTimestamp()
      });
      setIsAdding(false);
      setFormData({ name: '', age: '', gender: 'Male', relationship: 'Child' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMember = async (id) => {
    if (id === 'self') return;
    if (window.confirm('Are you sure you want to remove this profile?')) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'profiles', id));
        if (activeProfile === id) {
          setActiveProfile('self');
          setActiveProfileName('Primary');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '900px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
          <div>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem' }}>{t('family_profiles')}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Manage health records for your family members.</p>
          </div>
          <button className="btn primary" onClick={() => setIsAdding(!isAdding)}>
            {isAdding ? 'Cancel' : t('add_member')}
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAddMember} className="animate-fade-in" style={{ 
            background: 'rgba(255,255,255,0.03)', padding: '2rem', borderRadius: '20px', 
            border: '1px solid var(--border-color)', marginBottom: '2.5rem',
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('name')}</label>
              <input 
                type="text" className="input-field" required
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('age')}</label>
              <input 
                type="number" className="input-field" required
                value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('gender')}</label>
              <select className="input-field" value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Relationship</label>
              <select className="input-field" value={formData.relationship} onChange={(e) => setFormData({...formData, relationship: e.target.value})}>
                <option value="Child">Child</option>
                <option value="Spouse">Spouse</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <button type="submit" className="btn primary" style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
              {t('save_profile')}
            </button>
          </form>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {members.map((member) => (
            <div 
              key={member.id} 
              className="glass-panel" 
              style={{ 
                padding: '1.5rem', cursor: 'pointer', transition: 'var(--transition)',
                border: activeProfile === member.id ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: activeProfile === member.id ? 'rgba(139, 92, 246, 0.05)' : 'var(--surface-color)'
              }}
              onClick={() => {
                setActiveProfile(member.id);
                setActiveProfileName(member.name);
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ 
                  width: '48px', height: '48px', borderRadius: '12px', 
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white',
                  fontWeight: 'bold', fontSize: '1.25rem', marginBottom: '1rem'
                }}>
                  {member.name[0]}
                </div>
                {member.id !== 'self' && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteMember(member.id); }}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                )}
              </div>
              <h3 style={{ margin: '0.5rem 0', color: 'var(--text-primary)' }}>{member.name}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {member.relationship} {member.age ? `• ${member.age} years` : ''}
              </p>
              {activeProfile === member.id && (
                <div style={{ marginTop: '1rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
                  Active Profile
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FamilyProfiles;
