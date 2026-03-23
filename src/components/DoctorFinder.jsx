import React, { useState } from 'react';

const DoctorFinder = ({ t }) => {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getGeolocation = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLoading(false);
      },
      () => {
        setError("Location access denied. Please enable it to find nearby doctors.");
        setLoading(false);
      }
    );
  };

  const getMapsLink = (query) => {
    if (location) {
      return `https://www.google.com/maps/search/${query}/@${location.lat},${location.lng},15z`;
    }
    return `https://www.google.com/maps/search/${query}/`;
  };

  const emergencyHelplines = [
    { name: "National Emergency", number: "112", icon: "🚨" },
    { name: "Ambulance", number: "102", icon: "🚑" },
    { name: "Medical Helpline", number: "108", icon: "🏥" },
    { name: "Blood Bank", number: "104", icon: "🩸" },
    { name: "Children Helpline", number: "1098", icon: "👶" }
  ];

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '900px', margin: '0 auto', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            {t('find_doctor')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Bridge the gap between digital diagnosis and physical care. Use these tools to find immediate help or connect with a specialist.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
          {/* SEARCH SECTION */}
          <div>
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--secondary)" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                Facility Finder (Nearby)
              </h3>
              
              {!location ? (
                <button onClick={getGeolocation} disabled={loading} className="btn primary" style={{ width: '100%', padding: '1rem' }}>
                  {loading ? t('locating') : t('find_centers')}
                </button>
              ) : (
                <div style={{ color: 'var(--secondary)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
                  📍 Region detected. Select a facility type:
                </div>
              )}

              {error && <div style={{ color: '#fca5a5', fontSize: '0.8rem', marginTop: '1rem' }}>{error}</div>}

              {location && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <a href={getMapsLink('Hospitals')} target="_blank" rel="noreferrer" className="btn" style={{ fontSize: '0.85rem' }}>{t('hospital')}</a>
                  <a href={getMapsLink('Pharmacy')} target="_blank" rel="noreferrer" className="btn" style={{ fontSize: '0.85rem' }}>{t('pharmacy')}</a>
                  <a href={getMapsLink('Pathology Lab')} target="_blank" rel="noreferrer" className="btn" style={{ fontSize: '0.85rem' }}>{t('lab')}</a>
                  <a href={getMapsLink('Pediatrician')} target="_blank" rel="noreferrer" className="btn" style={{ fontSize: '0.85rem' }}>{t('child_care')}</a>
                </div>
              )}
            </div>

            <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <h4 style={{ color: '#6ee7b7', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Telehealth Connect</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
                If you are in a very remote area, consider using a Telemedicine service. You can share your NeuroDiagnostix AI report directly via WhatsApp or Email.
              </p>
            </div>
          </div>

          {/* HELPLINES SECTION */}
          <div>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              {t('helpline')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {emergencyHelplines.map((h, i) => (
                <div key={i} style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                  padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border-color)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>{h.icon}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.9rem' }}>{h.name}</span>
                  </div>
                  <a href={`tel:${h.number}`} style={{ 
                    color: 'var(--primary)', fontWeight: 700, fontSize: '1.1rem', textDecoration: 'none',
                    background: 'rgba(139, 92, 246, 0.1)', padding: '0.4rem 0.8rem', borderRadius: '8px'
                  }}>
                    {h.number}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
          <p style={{ color: '#fca5a5', fontSize: '0.8rem', textAlign: 'center', margin: 0, fontWeight: 500 }}>
            🚨 If you have a life-threatening emergency, please seek immediate physical attention at the nearest hospital. Do not rely solely on digital reports.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorFinder;
