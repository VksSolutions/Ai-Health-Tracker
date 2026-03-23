import React, { useState } from 'react';
import { generateNutritionPlan } from '../services/aiService';

const NutritionPlanner = ({ t, language }) => {
  const [goal, setGoal] = useState('Anemia Prevention');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const goals = [
    { id: 'anemia', name: 'Anaemia Prevention (Iron Rich)', icon: '🩸' },
    { id: 'bone', name: 'Bone Health (Calcium)', icon: '🦴' },
    { id: 'diabetes', name: 'Diabetes Management', icon: '🥗' },
    { id: 'immunity', name: 'Immunity Boost', icon: '🛡️' },
    { id: 'growth', name: 'Child Growth & Development', icon: '👶' }
  ];

  const handleGenerate = async () => {
    setLoading(true);
    setPlan(null);
    setError(null);
    try {
      const result = await generateNutritionPlan(goal, language);
      setPlan(result);
    } catch (err) {
      setError("Unable to generate plan. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line></svg>
             {t('nutrition_planner')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>AI-driven diet plans based on locally available, affordable crops.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2.5rem' }}>
          {/* Left: Input Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
             <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '1.5rem' }}>{t('nutrition_goal')}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                   {goals.map(g => (
                     <button 
                       key={g.id}
                       onClick={() => setGoal(g.name)}
                       style={{ 
                         padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)',
                         background: goal === g.name ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                         color: goal === g.name ? 'var(--primary)' : 'var(--text-secondary)',
                         textAlign: 'left', cursor: 'pointer', transition: 'all 0.3s ease',
                         display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 500
                       }}
                     >
                       <span style={{ fontSize: '1.25rem' }}>{g.icon}</span>
                       {g.name}
                     </button>
                   ))}
                </div>
                <button 
                  onClick={handleGenerate} 
                  disabled={loading}
                  className="btn primary" 
                  style={{ width: '100%', marginTop: '2rem', padding: '1rem' }}
                >
                  {loading ? 'Generating...' : 'Generate Local Diet Plan'}
                </button>
             </div>

             {plan && (
               <div className="glass-panel animate-slide-up" style={{ padding: '1.5rem', borderLeft: '4px solid var(--secondary)' }}>
                  <h3 style={{ fontSize: '0.9rem', color: 'var(--secondary)', textTransform: 'uppercase', marginBottom: '1rem' }}>{t('local_crops')}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                     {plan.localCrops.map((crop, i) => (
                       <span key={i} style={{ padding: '0.4rem 0.8rem', background: 'rgba(20, 184, 166, 0.1)', borderRadius: '8px', fontSize: '0.85rem', color: '#6ee7b7' }}>{crop}</span>
                     ))}
                  </div>
               </div>
             )}
          </div>

          {/* Right: Plan Display */}
          <div style={{ minHeight: '400px' }}>
             {loading && (
               <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                  <div className="typing-indicator"><span></span><span></span><span></span></div>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Our AI is researching local crops for your plan...</p>
               </div>
             )}

             {error && (
               <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '20px', border: '1px solid #ef444433' }}>
                  <p style={{ color: '#fca5a5' }}>{error}</p>
               </div>
             )}

             {!plan && !loading && !error && (
               <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: 0.5, border: '2px dashed var(--border-color)', borderRadius: '24px' }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  <p style={{ marginTop: '1rem' }}>Select a goal to generate your personalized local diet plan.</p>
               </div>
             )}

             {plan && (
               <div className="animate-fade-in">
                  <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem', fontSize: '1.5rem' }}>{plan.title}</h2>
                  
                  <div style={{ marginBottom: '2rem' }}>
                    {plan.highlights.map((h, i) => (
                      <div key={i} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                        <span style={{ color: 'var(--primary)' }}>✓</span> {h}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {plan.plan.map((item, i) => (
                      <div key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                         <div style={{ color: 'var(--primary)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{item.meal}</div>
                         <div style={{ color: 'var(--text-primary)', fontSize: '1rem', lineHeight: 1.5 }}>{item.suggestion}</div>
                      </div>
                    ))}
                  </div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NutritionPlanner;
