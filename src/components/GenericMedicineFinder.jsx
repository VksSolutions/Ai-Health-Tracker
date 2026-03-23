import React, { useState } from 'react';
import { findGenericMedicines } from '../services/aiService';

const GenericMedicineFinder = ({ t, language, setCurrentView }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await findGenericMedicines(query, language);
      if (!data || (data.alternatives && data.alternatives.length === 0 && !data.genericSalt)) {
        setError("No specific generic alternatives found for this brand. Please consult a pharmacist.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch (err) {
      console.error("Finder UI Error:", err);
      setError("AI was unable to process this request. Please try a different medicine name.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
             {t('generic_finder')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Save money by finding high-quality generic equivalents of branded medicines.</p>
        </div>

        <form onSubmit={handleSearch} style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Enter brand name (e.g., Augmentin, Crocin, Januvia)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ flex: 1, fontSize: '1.1rem', padding: '1.25rem' }}
            />
            <button type="submit" disabled={loading} className="btn primary" style={{ padding: '0 2rem' }}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>

        {error && <div style={{ color: '#fca5a5', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid #ef444433', marginBottom: '2rem' }}>{error}</div>}

        {result && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2.5rem' }}>
               <div style={{ flex: 1, padding: '2rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>{t('branded_name')}</span>
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: '0.5rem 0' }}>{result.brandedName}</h3>
               </div>
               <div style={{ flex: 1, padding: '2rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '20px', border: '1px solid var(--primary)' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary)' }}>{t('generic_salt')}</span>
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: '0.5rem 0' }}>{result.genericSalt}</h3>
               </div>
            </div>

            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Top Generic Alternatives</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
               {result.alternatives.map((alt, i) => (
                 <div key={i} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                    <div>
                       <div style={{ fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{alt.name}</div>
                       <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{alt.manufacturer}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                       <div style={{ color: 'var(--secondary)', fontWeight: 700, fontSize: '1.25rem' }}>{alt.estPrice}</div>
                       <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Estimated</div>
                    </div>
                 </div>
               ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                 <h4 style={{ color: '#10b981', margin: '0 0 0.5rem 0' }}>Savings Advice</h4>
                 <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{result.savingsNote}</p>
                 <button 
                  onClick={() => setCurrentView('stock')}
                  style={{ marginTop: '1.5rem', background: '#10b981', color: 'white', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
                 >
                   Check in Stock Tracker
                 </button>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                 <h4 style={{ color: 'var(--primary)', margin: '0 0 0.5rem 0' }}>Usage Guidelines</h4>
                 <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{result.usage}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenericMedicineFinder;
