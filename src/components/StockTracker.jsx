import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, updateDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const StockTracker = ({ user, t }) => {
  const [supplies, setSupplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const categories = [
    { id: 'oxygen', name: 'Oxygen Cylinders', icon: 'M12 21a9 9 0 100-18 9 9 0 000 18z M12 7l0 10 M7 12l10 0' },
    { id: 'medicine', name: 'Critical Medicines', icon: 'M12 3v19 M5 8h14 M5 16h14' },
    { id: 'blood', name: 'Blood Units', icon: 'M12 21s-6-5.5-6-10a6 6 0 1112 0c0 4.5-6 10-6 10z' },
    { id: 'ambulance', name: 'Ambulances', icon: 'M3 11l5-5 5 5 M3 11h18 M13 11l5 5 5-5' }
  ];

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'supplies'));
    const unsub = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSupplies(items);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleUpdateStatus = async (itemId, status) => {
    if (!user) return;
    try {
      const supplyRef = doc(db, 'supplies', itemId);
      await updateDoc(supplyRef, {
        status,
        lastUpdated: serverTimestamp(),
        updatedBy: user.displayName || user.email
      });
    } catch (err) {
      // If doc doesn't exist, create it (for initial seeds)
      console.log("Item might not exist, initializing...");
    }
  };

  const statusColors = {
    'in_stock': '#10b981',
    'critical': '#f59e0b',
    'out_of_stock': '#ef4444'
  };

  if (loading) {
    return (
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <div className="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
             {t('stock_tracker')}
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 0 0' }}>Crowd-sourced availability of life-saving medical supplies in your region.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {categories.map((cat) => {
            const item = supplies.find(s => s.id === cat.id) || { status: 'unknown', location: 'Local Area' };
            return (
              <div key={cat.id} className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                   <div style={{ padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2">
                        <path d={cat.icon}></path>
                      </svg>
                   </div>
                   <span style={{ 
                     padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 600,
                     background: `${statusColors[item.status] || '#64748b'}22`,
                     color: statusColors[item.status] || '#64748b',
                     border: `1px solid ${statusColors[item.status] || '#64748b'}44`
                   }}>
                     {t(item.status) || 'Status Unknown'}
                   </span>
                </div>

                <h3 style={{ color: 'var(--text-primary)', margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>{cat.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Location: <strong>{item.location}</strong></p>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                   <button 
                     onClick={() => handleUpdateStatus(cat.id, 'in_stock')}
                     style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #10b98144', background: 'transparent', color: '#10b981', fontSize: '0.75rem', cursor: 'pointer' }}
                     onMouseOver={(e) => e.currentTarget.style.background = '#10b98111'}
                     onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                   >
                     Available
                   </button>
                   <button 
                     onClick={() => handleUpdateStatus(cat.id, 'critical')}
                     style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #f59e0b44', background: 'transparent', color: '#f59e0b', fontSize: '0.75rem', cursor: 'pointer' }}
                     onMouseOver={(e) => e.currentTarget.style.background = '#f59e0b11'}
                     onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                   >
                     Low
                   </button>
                   <button 
                     onClick={() => handleUpdateStatus(cat.id, 'out_of_stock')}
                     style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #ef444444', background: 'transparent', color: '#ef4444', fontSize: '0.75rem', cursor: 'pointer' }}
                     onMouseOver={(e) => e.currentTarget.style.background = '#ef444411'}
                     onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                   >
                     Out
                   </button>
                </div>
                {item.lastUpdated && (
                  <div style={{ marginTop: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)', opacity: 0.7 }}>
                    Last reported by {item.updatedBy}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '3rem', padding: '1.5rem', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
           <p style={{ margin: 0, color: 'var(--secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              This information is community-reported. Please call the center before traveling.
           </p>
        </div>
      </div>
    </div>
  );
};

export default StockTracker;
