import React, { useState } from 'react';
import { analyzeMedicalReport } from '../services/aiService';

const ReportInterpreter = ({ t, language }) => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeMedicalReport(image);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
             {t('report_interpreter')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Upload your lab report or prescription to get a simple, jargon-free explanation.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1.5fr' : '1fr', gap: '2.5rem', transition: 'all 0.5s ease' }}>
          {/* Upload Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div 
              className={`scan-zone ${loading ? 'scanning' : ''}`}
              onClick={() => document.getElementById('report-upload').click()}
              style={{ height: result ? '300px' : '400px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
            >
              <div className="scan-line"></div>
              {preview ? (
                <img src={preview} alt="Report Preview" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '12px', objectFit: 'contain' }} />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.5" style={{ marginBottom: '1rem' }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  <p style={{ color: 'var(--text-secondary)' }}>Click to upload report photo</p>
                </div>
              )}
              <input id="report-upload" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            </div>

            {image && !result && (
              <button 
                onClick={handleAnalyze} 
                disabled={loading}
                className="btn primary" 
                style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem' }}
              >
                {loading ? 'Interpreting...' : t('interpret_report')}
              </button>
            )}

            {error && <div style={{ color: '#fca5a5', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid #ef444433', fontSize: '0.9rem' }}>{error}</div>}
          </div>

          {/* Result Section */}
          {result && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
               <div className="glass-panel" style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.05em' }}>{result.reportType}</span>
                  </div>
                  <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Summary</h3>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '1.05rem' }}>{result.summary}</p>
               </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ color: 'var(--text-primary)', fontSize: '0.9rem', textTransform: 'uppercase', opacity: 0.7 }}>Detailed Findings</h4>
                  {result.metrics.map((m, i) => (
                    <div key={i} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'rgba(255,255,255,0.01)' }}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.name}</span>
                          <span style={{ 
                            fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '4px',
                            background: m.status === 'Normal' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239,68,68,0.1)',
                            color: m.status === 'Normal' ? '#10b981' : '#ef4444'
                          }}>{m.value} ({m.status})</span>
                       </div>
                       <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                         <strong>Simple Term:</strong> {m.explanation}
                       </p>
                    </div>
                  ))}
               </div>

               <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--secondary)', background: 'rgba(20, 184, 166, 0.03)' }}>
                  <h4 style={{ color: 'var(--secondary)', marginBottom: '0.5rem' }}>Recommendation</h4>
                  <p style={{ margin: 0, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{result.recommendation}</p>
               </div>

               <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.6, fontStyle: 'italic' }}>{result.disclaimer}</p>
               
               <button className="btn" onClick={() => {setResult(null); setImage(null); setPreview(null);}} style={{ alignSelf: 'flex-start' }}>Upload Another</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportInterpreter;
