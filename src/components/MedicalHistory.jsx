import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import MedicalReportTemplate from './MedicalReportTemplate';

const MedicalHistory = ({ user, activeProfile, t }) => {
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [exportingId, setExportingId] = useState(null);
  const pdfRef = useRef();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!db) {
        setLoading(false);
        setError("Database not configured in .env.local");
        return;
      }
      try {
        const historyRef = activeProfile === 'self' 
          ? collection(db, 'users', user.uid, 'history')
          : collection(db, 'users', user.uid, 'profiles', activeProfile, 'history');
          
        const q = query(
          historyRef,
          orderBy('createdAt', 'desc'),
          limit(20)
        );
        const querySnapshot = await getDocs(q);
        const items = [];
        querySnapshot.forEach((doc) => {
          items.push({ id: doc.id, ...doc.data() });
        });
        setHistoryItems(items);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Failed to load history.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  const handleDownloadPdf = async (item) => {
    setExportingId(item.id);
    // Give state a moment to render the hidden template
    setTimeout(async () => {
      try {
        if (!pdfRef.current) return;
        const canvas = await html2canvas(pdfRef.current, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#0f172a',
          windowWidth: 800
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`NeuroDiagnostix_History_${item.createdAt.substring(0, 10)}.pdf`);
      } catch (error) {
        console.error('Failed to generate PDF', error);
      } finally {
        setExportingId(null);
      }
    }, 100);
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  const activeItemForExport = historyItems.find(i => i.id === exportingId);

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '850px', margin: '0 auto', width: '100%' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {t('history')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Review past analyses and download archived reports.</p>
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {historyItems.map((item) => (
            <div key={item.id} className="history-item" style={{ 
              background: expandedId === item.id ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.3)', 
              border: '1px solid var(--border-color)', 
              borderRadius: '16px', 
              overflow: 'hidden',
              transition: 'all 0.3s ease'
            }}>
              {/* ITEM HEADER (CLICKABLE) */}
              <div 
                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                style={{ padding: '1.5rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ 
                    width: '50px', height: '50px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', 
                    display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0
                  }}>
                    {item.type === 'image' ? (
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    ) : (
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    )}
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem' }}>
                      {item.type === 'image' ? 'Visual Scan' : 'Symptom Analysis'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ background: 'rgba(20, 184, 166, 0.1)', color: 'var(--secondary)', padding: '0.3rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
                    {item.confidence}
                  </span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" style={{ transform: expandedId === item.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
              </div>

              {/* EXPANDED CONTENT */}
              {expandedId === item.id && (
                <div className="animate-fade-in" style={{ padding: '0 1.5rem 1.5rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                    <div>
                      <h4 style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('dashboard')}</h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                         {item.findings?.map((f, i) => <span key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem' }}>{f}</span>)}
                      </div>
                      
                      <h4 style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>{t('symptoms')}</h4>
                      <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.5, fontStyle: 'italic', margin: 0 }}>
                        "{item.symptomsInput}"
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                       {item.imageUrl && (
                         <div style={{ marginBottom: '1rem' }}>
                            <h4 style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem', textAlign: 'right' }}>Uploaded Image</h4>
                            <img src={item.imageUrl} alt="Result Scan" style={{ maxWidth: '100%', borderRadius: '12px', border: '1px solid var(--border-color)', cursor: 'zoom-in' }} onClick={() => window.open(item.imageUrl, '_blank')} />
                         </div>
                       )}
                        <button 
                         onClick={(e) => { e.stopPropagation(); handleDownloadPdf(item); }} 
                         disabled={exportingId === item.id}
                         className="btn primary" 
                         style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                       >
                         {exportingId === item.id ? t('saving') : <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> {t('download_pdf')}</>}
                       </button>
                    </div>
                  </div>

                  {item.medicines && item.medicines.length > 0 && (
                    <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                      <h4 style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('medicines')}</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                        {item.medicines.map((m, i) => (
                          <div key={i} style={{ background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                            <div style={{ fontWeight: 600 }}>{m.name}</div>
                            <div style={{ opacity: 0.7, fontSize: '0.75rem' }}>{m.purpose}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* HIDDEN TEMPLATE FOR PDF EXPORT */}
      {exportingId && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <MedicalReportTemplate ref={pdfRef} user={user} results={activeItemForExport} />
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;
