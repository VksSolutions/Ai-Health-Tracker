import React, { forwardRef } from 'react';

const MedicalReportTemplate = forwardRef(({ user, results }, ref) => {
  if (!results) return null;

  return (
    <div ref={ref} style={{ 
      padding: '2rem', 
      background: '#0f172a', // Matching our dark theme
      color: 'white',
      width: '100%',
      maxWidth: '800px',
      margin: '0 auto',
      borderRadius: '12px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    }}>
      {/* HEADER */}
      <div style={{ borderBottom: '2px solid #10b981', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', color: '#fff' }}>NeuroDiagnostix AI Report</h1>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>Verified Medical Analysis | Confidential</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#10b981', padding: '0.4rem 1rem', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 600 }}>
              {results.confidence || 'XX%'} Confidence
            </div>
            <p style={{ margin: '0.75rem 0 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>Report Date: {results.createdAt ? new Date(results.createdAt).toLocaleDateString() : 'Pending'}</p>
          </div>
        </div>
      </div>

      {/* PATIENT INFO */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '10px', marginBottom: '2.5rem' }}>
        <div>
          <small style={{ color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 700 }}>Patient Name</small>
          <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 600, marginTop: '0.25rem' }}>{user?.displayName || 'Anonymous Patient'}</div>
        </div>
        <div>
          <small style={{ color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 700 }}>Demographics (Age/Sex)</small>
          <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 600, marginTop: '0.25rem' }}>{results.profile?.age || 'N/A'} / {results.profile?.gender || 'N/A'}</div>
        </div>
        <div>
          <small style={{ color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 700 }}>Patient ID</small>
          <div style={{ color: '#fff', fontSize: '0.9rem', marginTop: '0.25rem', opacity: 0.8 }}>{user?.uid?.substring(0, 8) || 'N/A'}</div>
        </div>
        {results.profile?.allergies && (
          <div style={{ gridColumn: 'span 3', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
            <small style={{ color: '#fca5a5', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 700 }}>Known Allergies</small>
            <div style={{ color: '#fca5a5', fontSize: '0.9rem', marginTop: '0.25rem' }}>{results.profile.allergies}</div>
          </div>
        )}
      </div>

      {/* INPUT ANALYSIS */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.1rem', color: '#10b981', borderLeft: '4px solid #10b981', paddingLeft: '1rem', marginBottom: '1.25rem' }}>Input Analysis</h2>
        <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {results.type === 'image' && results.imageUrl ? (
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
              <img src={results.imageUrl} alt="Analysis Scan" style={{ maxWidth: '300px', borderRadius: '8px', border: '1px solid #334155' }} />
              <p style={{ color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>This report was generated following an AI-assisted visual scan of the provided medical imagery shown here.</p>
            </div>
          ) : (
            <div>
              <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: '0 0 0.5rem 0', textTransform: 'uppercase' }}>Reported Symptoms</p>
              <p style={{ color: '#fff', fontSize: '1rem', lineHeight: 1.6, margin: 0, fontStyle: 'italic', background: 'rgba(0,0,0,0.1)', padding: '1rem', borderRadius: '6px' }}>
                "{results.symptomsInput}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* FINDINGS */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '1.1rem', color: '#10b981', borderLeft: '4px solid #10b981', paddingLeft: '1rem', marginBottom: '1.25rem' }}>Potential Findings</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {results.findings?.map((finding, idx) => (
            <div key={idx} style={{ background: 'rgba(16, 185, 129, 0.08)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.6rem 1.25rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 600 }}>
              {finding}
            </div>
          ))}
        </div>
      </div>

      {/* MEDICATIONS */}
      {results.medicines && results.medicines.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#10b981', borderLeft: '4px solid #10b981', paddingLeft: '1rem', marginBottom: '1.25rem' }}>Suggested Medications</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
            {results.medicines.map((medicine, idx) => (
              <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <h4 style={{ color: '#fff', margin: '0 0 0.5rem 0', fontSize: '1rem' }}>{medicine.name}</h4>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>{medicine.purpose}</p>
              </div>
            ))}
          </div>
          <p style={{ color: '#fca5a5', fontSize: '0.75rem', marginTop: '1rem', fontWeight: 500 }}>* Disclaimer: Consult a certified doctor before consuming any medication listed above.</p>
        </div>
      )}

      {/* FINAL RECOMMENDATION / DISCLAIMER */}
      <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '12px', marginTop: 'auto' }}>
        <h4 style={{ color: '#fca5a5', margin: '0 0 0.75rem 0', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          Important Medical Disclaimer
        </h4>
        <p style={{ color: '#e2e8f0', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
          {results.recommendation}
        </p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '3rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
        <p style={{ color: '#475569', fontSize: '0.7rem', margin: 0 }}>NeuroDiagnostix Platform Analysis ID: {results.id || 'GEN-REPORT-001'}</p>
      </div>
    </div>
  );
});

export default MedicalReportTemplate;
