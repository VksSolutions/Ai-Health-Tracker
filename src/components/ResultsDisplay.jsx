import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ChatInterface from './ChatInterface';
import MedicalReportTemplate from './MedicalReportTemplate';
import { collection, addDoc } from 'firebase/firestore';

const ResultsDisplay = ({ user, activeProfile, activeProfileName, results, isProcessing, onReset, t, db }) => {
  const pdfRef = useRef();
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPdf = async () => {
    if (!pdfRef.current) return;
    setIsExporting(true);
    try {
      // Ensure the template is visible during capture
      const element = pdfRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0f172a',
        windowWidth: 800 // Ensure consistent width for A4
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`NeuroDiagnostix_Report_${results.type === 'text' ? 'Analysis' : 'Scan'}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleWhatsAppShare = () => {
    const findingsList = results.findings.join(', ');
    const medicineList = results.medicines.map(m => m.name).join(', ');
    const text = `🚨 *NeuroDiagnostix AI Medical Report* 🚨 %0A%0A*Patient:* ${activeProfileName} %0A*Findings:* ${findingsList} %0A*Medicines:* ${medicineList} %0A%0A_This report was generated using AI analysis. Please consult for professional confirmation._`;
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  const handleSetReminder = async (medicine) => {
    if (!db || !user) return;
    try {
      const remindersRef = activeProfile === 'self'
        ? collection(db, 'users', user.uid, 'reminders')
        : collection(db, 'users', user.uid, 'profiles', activeProfile, 'reminders');
      await addDoc(remindersRef, {
        name: medicine.name,
        purpose: medicine.purpose,
        dosage: medicine.dosage || 'As directed',
        createdAt: new Date().toISOString(),
        status: 'pending',
        nextTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() // Default 8h from now
      });
      alert(t('reminder_added'));
    } catch (err) {
      console.error("Failed to set reminder", err);
      alert("Failed to set reminder. Check connection.");
    }
  };

  if (isProcessing) {
    return (
      <div className="glass-panel animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div className="typing-indicator" style={{ marginBottom: '1.5rem' }}>
          <span></span><span></span><span></span>
        </div>
        <h3 style={{ color: 'var(--text-primary)' }}>{t('scanning')}</h3>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="glass-panel animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: 0.6 }}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <h3 style={{ color: 'var(--text-primary)' }}>{t('drop_image')}</h3>
      </div>
    );
  }

  const MEDICINE_IMAGES = [
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1576073719676-aa9557682088?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1550572017-edb169fa12e9?w=300&h=200&fit=crop',
    'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=300&h=200&fit=crop'
  ];

  return (
    <div className="glass-panel animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      <div ref={pdfRef} style={{ padding: '1.5rem', borderRadius: '12px' }}>
        {/* --- PDF REPORT HEADER --- */}
        <div style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '1rem', marginBottom: '2rem' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem' }}>NeuroDiagnostix AI</h1>
                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.8rem' }}>Automated Medical Analysis Report</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ background: 'rgba(20, 184, 166, 0.1)', color: 'var(--secondary)', padding: '0.25rem 0.75rem', borderRadius: '999px', fontWeight: 600, fontSize: '0.8rem' }}>
                  {results.confidence} Confidence
                </span>
                <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0', fontSize: '0.7rem' }}>Date: {new Date().toLocaleDateString()}</p>
              </div>
           </div>

           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px' }}>
              <div><small style={{ color: 'var(--text-secondary)' }}>PATIENT NAME</small><div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>{activeProfileName}</div></div>
              <div><small style={{ color: 'var(--text-secondary)' }}>AGE/GENDER</small><div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600 }}>{results.profile?.age || 'N/A'}/{results.profile?.gender || 'N/A'}</div></div>
              <div><small style={{ color: 'var(--text-secondary)' }}>CONTACT</small><div style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>{user?.email || 'N/A'}</div></div>
           </div>
        </div>

        {/* --- INPUT SECTION --- */}
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--primary)', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
             {t('symptoms')}
           </h3>
           <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              {results.type === 'image' && results.imageUrl ? (
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                   <img src={results.imageUrl} alt="Scan" style={{ width: '150px', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                   <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>Patient provided a medical image scan for visual analysis.</p>
                </div>
              ) : (
                <p style={{ color: 'var(--text-primary)', fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>"{results.symptomsInput}"</p>
              )}
           </div>
           {(results.profile?.allergies || results.profile?.conditions) && (
              <div style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
                {results.profile?.allergies && <div style={{ color: 'var(--text-secondary)' }}><strong>Known Allergies:</strong> <span style={{ color: '#fca5a5' }}>{results.profile.allergies}</span></div>}
                {results.profile?.conditions && <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}><strong>Medical History:</strong> {results.profile.conditions}</div>}
              </div>
           )}
        </div>

        {/* --- OUTPUT SECTION: FINDINGS --- */}
        <div style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ color: 'var(--primary)', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>{t('dashboard')}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {results.findings.map((finding, index) => (
              <div key={index} style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#6ee7b7', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 500 }}>
                {finding}
              </div>
            ))}
          </div>
        </div>

        {/* --- OUTPUT SECTION: MEDICINES --- */}
        {results.medicines && results.medicines.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--primary)', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('medicines')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              {results.medicines.map((medicine, index) => (
                <div key={index} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '0.75rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                   <div>
                     <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{medicine.name}</div>
                     <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{medicine.purpose}</div>
                   </div>
                   <button 
                     onClick={() => handleSetReminder(medicine)}
                     className="btn" 
                     style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem', alignSelf: 'flex-start', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                   >
                     + {t('set_reminder')}
                   </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- DISCLAIMER --- */}
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '8px' }}>
          <p style={{ color: '#fca5a5', fontSize: '0.8rem', margin: 0, lineHeight: 1.5 }}>
            <strong>IMPORTANT:</strong> {results.recommendation}
          </p>
        </div>
      </div>

      {/* --- DASHBOARD BUTTONS --- */}
      <div style={{ display: 'flex', gap: '1rem', padding: '0 1.5rem 1.5rem 1.5rem', marginTop: '1rem' }}>
        <button className="btn primary" onClick={handleDownloadPdf} disabled={isExporting} style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          {isExporting ? t('saving') : <><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> {t('download_pdf')}</>}
        </button>
        <button onClick={handleWhatsAppShare} className="btn" style={{ flex: 1, borderColor: '#10b981', color: '#10b981', background: 'rgba(16, 185, 129, 0.05)' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          {t('share')}
        </button>
        <button className="btn" onClick={onReset} style={{ flex: 1 }}>{t('reset')}</button>
      </div>

      <ChatInterface context={JSON.stringify(results)} />
      <style>{` .medicine-card { display: hidden; } `}</style>
    </div>
  );
};

export default ResultsDisplay;
