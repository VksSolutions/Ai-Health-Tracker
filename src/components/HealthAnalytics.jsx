import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const HealthAnalytics = ({ user, activeProfile, t }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ symptoms: {}, findings: {} });

  useEffect(() => {
    const fetchData = async () => {
      if (!db || !user) return;
      try {
        const historyRef = activeProfile === 'self' 
          ? collection(db, 'users', user.uid, 'history')
          : collection(db, 'users', user.uid, 'profiles', activeProfile, 'history');
        const q = query(historyRef, orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const docs = snap.docs.map(d => d.data());
        setHistory(docs);
        processStats(docs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const processStats = (data) => {
    const symptomsMap = {};
    const findingsMap = {};

    data.forEach(item => {
      // Basic frequency counting
      if (item.symptomsInput && typeof item.symptomsInput === 'string') {
        const words = item.symptomsInput.toLowerCase().split(/[ ,.;]+/);
        words.forEach(word => {
            if (word.length > 3) symptomsMap[word] = (symptomsMap[word] || 0) + 1;
        });
      }
      
      item.findings?.forEach(f => {
        findingsMap[f] = (findingsMap[f] || 0) + 1;
      });
    });

    setStats({
      symptoms: Object.entries(symptomsMap).sort((a,b) => b[1] - a[1]).slice(0, 5),
      findings: Object.entries(findingsMap).sort((a,b) => b[1] - a[1]).slice(0, 5)
    });
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '900px', margin: '0 auto', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
            {t('analytics')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>{t('trends_title')}</p>
        </div>

        {history.length < 2 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed var(--border-color)' }}>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{t('no_data')}</p>
            </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* FINDINGS CHART */}
            <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)' }}>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>Common Findings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {stats.findings.map(([name, count], i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                      <span style={{ color: 'var(--text-primary)' }}>{name}</span>
                      <span style={{ color: 'var(--secondary)' }}>{count} occurrences</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(count / stats.findings[0][1]) * 100}%`, background: 'var(--primary)', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SYMPTOMS ANALYSIS */}
            <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.2)' }}>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '1.5rem' }}>{t('frequency')}</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {stats.symptoms.map(([word, count], i) => (
                  <div key={i} style={{ 
                    padding: '0.75rem 1.25rem', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.2)', textAlign: 'center'
                  }}>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem' }}>{word}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{count} times</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TIMELINE OVERVIEW */}
        <div style={{ marginTop: '3rem', padding: '2rem', background: 'rgba(16, 185, 129, 0.03)', borderRadius: '24px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h4 style={{ color: '#10b981', margin: 0, fontSize: '1rem', fontWeight: 600 }}>Diagnostic Activity</h4>
                <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <span>Less</span>
                    <div style={{ width: '12px', height: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '2px' }}></div>
                    <div style={{ width: '12px', height: '12px', background: 'rgba(16, 185, 129, 0.3)', borderRadius: '2px' }}></div>
                    <div style={{ width: '12px', height: '12px', background: 'rgba(16, 185, 129, 0.6)', borderRadius: '2px' }}></div>
                    <div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '2px' }}></div>
                    <span>More</span>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '6px', height: '60px', alignItems: 'flex-end', padding: '0 0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {history.slice(0, 50).reverse().map((item, i) => {
                    const intensity = (i % 5) + 2; // Simulated intensity for visual effect
                    return (
                        <div key={i} title={`${new Date(item.createdAt).toLocaleDateString()}: ${item.findings[0]}`} style={{ 
                            flex: 1, 
                            height: `${30 + (intensity * 10)}%`, 
                            background: `rgba(16, 185, 129, ${0.1 * intensity})`, 
                            borderRadius: '4px', 
                            border: '1px solid rgba(16, 185, 129, 0.2)',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.transform = 'scaleY(1.2)'; e.currentTarget.style.background = 'var(--primary)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.transform = 'scaleY(1)'; e.currentTarget.style.background = `rgba(16, 185, 129, ${0.1 * intensity})`; }}
                        ></div>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default HealthAnalytics;
