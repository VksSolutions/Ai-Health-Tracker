import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const MedicineReminders = ({ user, activeProfile, t }) => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !user) return;
    const remindersRef = activeProfile === 'self'
      ? collection(db, 'users', user.uid, 'reminders')
      : collection(db, 'users', user.uid, 'profiles', activeProfile, 'reminders');
    const q = query(
      remindersRef,
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReminders(items);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const handleMarkTaken = async (id) => {
    try {
      const ref = activeProfile === 'self'
        ? doc(db, 'users', user.uid, 'reminders', id)
        : doc(db, 'users', user.uid, 'profiles', activeProfile, 'reminders', id);
      await updateDoc(ref, {
        status: 'taken',
        lastTaken: new Date().toISOString(),
        nextTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const ref = activeProfile === 'self'
        ? doc(db, 'users', user.uid, 'reminders', id)
        : doc(db, 'users', user.uid, 'profiles', activeProfile, 'reminders', id);
      await deleteDoc(ref);
    } catch (err) {
      console.error(err);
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
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {t('reminders')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Manage your daily medication schedule.</p>
          </div>
        </div>

        {reminders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(0,0,0,0.1)', borderRadius: '16px', border: '1px dashed var(--border-color)' }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{t('no_reminders')}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {reminders.map(reminder => (
              <div key={reminder.id} className="glass-panel" style={{ 
                padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                borderLeft: reminder.status === 'pending' ? '4px solid var(--primary)' : '4px solid #10b981',
                background: 'rgba(255,255,255,0.02)'
              }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                   <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '0.75rem', borderRadius: '12px' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M4.83,21.06c.33,.45,.85,.66,1.25,.66,.31,0,.61-.13,.82-.34l5.34-5.34,3.54,3.54c.78,.78,2.05,.78,2.83,0l5.34-5.34c.78-.78,.78-2.05,0-2.83l-3.54-3.54,5.34-5.34c.45-.45,.66-.97,.45-1.38-.21-.41-.74-.62-1.25-.41-.31,.04-.61,.17-.82,.38l-5.34,5.34L15.3,.25c-.78-.78-2.05-.78-2.83,0L7.13,5.59c-.78,.78-.78,2.05,0,2.83l3.54,3.54-5.34,5.34c-.45,.45-.66,.97-.45,1.38s.74,.62,1.25,.41,1.15-1.15,1.15-1.15l2.67-2.67-5.34-5.34c-.45-.45-.97-.66-1.38-.24s-.62,.74-.41,1.25,1.15,1.15,1.15,1.15"/></svg>
                   </div>
                   <div>
                      <h4 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.1rem' }}>{reminder.name}</h4>
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                         <span>🕒 {t('time')}: {new Date(reminder.nextTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         <span>💊 {reminder.dosage}</span>
                      </div>
                   </div>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                   {reminder.status === 'pending' && (
                     <button onClick={() => handleMarkTaken(reminder.id)} className="btn primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                        {t('mark_taken')}
                     </button>
                   )}
                   <button onClick={() => handleDelete(reminder.id)} className="btn" style={{ padding: '0.5rem', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#fca5a5' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineReminders;
