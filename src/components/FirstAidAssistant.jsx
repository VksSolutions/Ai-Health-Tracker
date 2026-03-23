import React, { useState } from 'react';

const FirstAidAssistant = ({ t }) => {
  const [selectedGuide, setSelectedGuide] = useState(null);

  const guides = [
    {
      id: 'snake_bite',
      title: t('snake_bite'),
      icon: '🐍',
      color: '#ef4444',
      steps: [
        "Keep the person calm and still. Movement spreads venom.",
        "Keep the bite area BELOW the level of the heart.",
        "Remove any tight jewelry or clothing near the bite.",
        "DO NOT cut the bite or try to suck out venom.",
        "DO NOT apply ice or a tourniquet.",
        "Get to a hospital immediately for anti-venom."
      ]
    },
    {
      id: 'burns',
      title: t('burns'),
      icon: '🔥',
      color: '#f97316',
      steps: [
        "Run COOL (not cold) water over the burn for 10-20 minutes.",
        "Remove any jewelry or clothing before the area swells.",
        "Cover the burn loosely with a clean, dry cloth or plastic wrap.",
        "DO NOT pop any blisters.",
        "DO NOT apply butter, toothpaste, or ointments.",
        "Seek medical help for large or deep burns."
      ]
    },
    {
      id: 'cpr',
      title: t('cpr'),
      icon: '❤️',
      color: '#dc2626',
      steps: [
        "Check the scene for safety and the person for responsiveness.",
        "Call for help (SOS) immediately.",
        "Place hands in the center of the chest.",
        "Push HARD and FAST (100-120 compressions per minute).",
        "Allow the chest to recoil completely between pushes.",
        "Continue until professional help arrives or the person responds."
      ]
    },
    {
      id: 'heatstroke',
      title: t('heatstroke'),
      icon: '☀️',
      color: '#fbbf24',
      steps: [
        "Move the person to a cool, shaded area immediately.",
        "Loosen or remove excess clothing.",
        "Cool the person with water, fans, or wet cloths (especially neck/armpits).",
        "If they are conscious, give small sips of water.",
        "Monitor breathing and responsiveness.",
        "Stay with them until help arrives."
      ]
    }
  ];

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
             {t('first_aid')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Life-saving instructions for common emergencies. Always call for professional help first.</p>
        </div>

        {!selectedGuide ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            {guides.map(guide => (
              <div 
                key={guide.id}
                onClick={() => setSelectedGuide(guide)}
                style={{ 
                  padding: '2rem', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid var(--border-color)', cursor: 'pointer', textAlign: 'center',
                  transition: 'all 0.2s transform'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{guide.icon}</div>
                <h4 style={{ color: 'var(--text-primary)', margin: 0 }}>{guide.title}</h4>
              </div>
            ))}
          </div>
        ) : (
          <div className="animate-fade-in" style={{ borderTop: `4px solid ${selectedGuide.color}`, paddingTop: '1.5rem' }}>
             <button 
              onClick={() => setSelectedGuide(null)}
              style={{ padding: '0.5rem 1rem', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}
             >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                Back to Guides
             </button>
             
             <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <span style={{ fontSize: '2.5rem' }}>{selectedGuide.icon}</span>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: 0 }}>{selectedGuide.title}</h3>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {selectedGuide.steps.map((step, i) => (
                  <div key={i} style={{ 
                    display: 'flex', gap: '1.25rem', padding: '1.25rem', 
                    background: i === 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(255,255,255,0.02)', 
                    borderRadius: '12px', border: i === 0 ? '1px solid rgba(239,68,68,0.2)' : '1px solid var(--border-color)'
                  }}>
                    <div style={{ 
                      minWidth: '28px', height: '28px', borderRadius: '50%', background: i === 0 ? '#ef4444' : 'var(--primary)',
                      color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem'
                    }}>
                      {i + 1}
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5, fontSize: '1.05rem' }}>{step}</p>
                  </div>
                ))}
             </div>

             <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: '#ef4444', color: 'white', padding: '0.5rem', borderRadius: '50%' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.25-2.25a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </div>
                <div>
                  <h4 style={{ color: '#ef4444', margin: '0 0 0.25rem 0' }}>Call Emergency Immediately</h4>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>If you are alone, use speakerphone while performing first aid.</p>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FirstAidAssistant;
