import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';

const CommunityConnect = ({ user, t }) => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRegModal, setShowRegModal] = useState(false);
  const [searchType, setSearchType] = useState('All');
  const [regData, setRegData] = useState({
    name: '',
    phone: '',
    bloodType: 'O+',
    location: '',
    type: 'Blood' // Blood or Oxygen
  });

  const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  useEffect(() => {
    const q = query(collection(db, 'donors'), where('available', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const donorList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDonors(donorList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'donors'), {
        ...regData,
        userId: user.uid,
        available: true,
        createdAt: serverTimestamp()
      });
      setShowRegModal(false);
      alert("Registered successfully as a community donor!");
    } catch (err) {
      console.error("Error registering donor:", err);
    }
  };

  const filteredDonors = searchType === 'All' 
    ? donors 
    : donors.filter(d => d.bloodType === searchType || d.type === searchType);

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
          <div>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
               {t('community_connect')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Find local volunteer donors for blood or emergency oxygen near you.</p>
          </div>
          <button onClick={() => setShowRegModal(true)} className="btn primary">
            {t('be_a_donor')}
          </button>
        </div>

        <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {['All', 'O+', 'O-', 'A+', 'B+', 'AB+', 'Oxygen'].map(type => (
            <button 
              key={type}
              onClick={() => setSearchType(type)}
              style={{
                padding: '0.6rem 1.25rem', borderRadius: '20px', border: '1px solid var(--border-color)',
                background: searchType === type ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                color: searchType === type ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap'
              }}
            >
              {type}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div className="typing-indicator"><span></span><span></span><span></span></div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {filteredDonors.length > 0 ? filteredDonors.map(donor => (
              <div key={donor.id} className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', position: 'relative' }}>
                <div style={{ 
                  position: 'absolute', top: '1.25rem', right: '1.25rem', 
                  background: donor.type === 'Oxygen' ? '#0ea5e9' : '#ef4444', 
                  color: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 
                }}>
                  {donor.type === 'Oxygen' ? 'O2' : donor.bloodType}
                </div>
                <h4 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0' }}>{donor.name}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  {donor.location}
                </div>
                <a 
                  href={`tel:${donor.phone}`}
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'var(--surface-color)',
                    border: '1px solid var(--border-color)', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--surface-color)'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.25-2.25a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  Call Now
                </a>
              </div>
            )) : (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                No active donors found for this filter.
              </div>
            )}
          </div>
        )}
      </div>

      {showRegModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ maxWidth: '500px', width: '90%', padding: '2.5rem' }}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>{t('be_a_donor')}</h3>
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Full Name</label>
                <input required className="input-field" value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} placeholder="Your Name" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Supply Type</label>
                  <select className="input-field" value={regData.type} onChange={e => setRegData({...regData, type: e.target.value})}>
                    <option value="Blood">Blood Donor</option>
                    <option value="Oxygen">Emergency Oxygen</option>
                  </select>
                </div>
                {regData.type === 'Blood' && (
                  <div>
                    <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Blood Type</label>
                    <select className="input-field" value={regData.bloodType} onChange={e => setRegData({...regData, bloodType: e.target.value})}>
                      {bloodTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div>
                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Phone Number</label>
                <input required type="tel" className="input-field" value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} placeholder="+91 XXX XXX XXXX" />
              </div>
              <div>
                <label style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Village / Area</label>
                <input required className="input-field" value={regData.location} onChange={e => setRegData({...regData, location: e.target.value})} placeholder="Location" />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn primary" style={{ flex: 1 }}>Register</button>
                <button type="button" onClick={() => setShowRegModal(false)} className="btn" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityConnect;
