import React from 'react';

const Sidebar = ({ currentView, setCurrentView, activeProfile, activeProfileName, t }) => {
  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'history', label: t('history'), icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'reminders', label: t('reminders'), icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
    { id: 'analytics', label: t('analytics'), icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: 'family', label: t('family_profiles'), icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
    { id: 'stock', label: t('stock_tracker'), icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z' },
    { id: 'search', label: "Smart Search", icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { id: 'nutrition', label: t('nutrition_planner'), icon: 'M12 21a9 9 0 100-18 9 9 0 000 18z M12 7l0 10 M7 12l10 0' },
    { id: 'firstaid', label: t('first_aid'), icon: 'M10.29 3.86L1.82 18a2 2 0 00 1.71 3h16.94a2 2 0 00 1.71-3L13.71 3.86a2 2 0 00-3.42 0z' },
    { id: 'community', label: t('community'), icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857' },
    { id: 'report', label: t('report_interpreter'), icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  ];

  return (
    <aside className="glass-panel sidebar-scroll" style={{
      width: '280px', height: 'calc(100vh - 3rem)', display: 'flex', flexDirection: 'column',
      padding: '2rem 1.25rem', borderRadius: '24px', border: '1px solid var(--border-color)',
      flexShrink: 0, margin: '1.5rem', overflowY: 'auto'
    }}>
      <style>{`
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.2); borderRadius: 10px; }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover { background: var(--primary); }
      `}</style>
      
      <div style={{ marginBottom: '2rem', padding: '0.5rem' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Active Profile</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold', fontSize: '0.8rem' }}>
            {activeProfile === 'self' ? 'S' : 'F'}
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
            {activeProfileName}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '1rem 1.5rem', borderRadius: '14px', border: 'none',
              background: currentView === item.id ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
              color: currentView === item.id ? 'var(--primary)' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.3s ease', textAlign: 'left',
              fontWeight: currentView === item.id ? 600 : 500
            }}
            onMouseOver={(e) => { if (currentView !== item.id) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
            onMouseOut={(e) => { if (currentView !== item.id) e.currentTarget.style.background = 'transparent'; }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={item.icon}></path>
            </svg>
            <span style={{ fontSize: '1rem' }}>{item.label}</span>
            {currentView === item.id && <div style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)' }}></div>}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 'auto', padding: '1.5rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.1)' }}>
        <h4 style={{ color: 'var(--primary)', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>NeuroDiag Pro</h4>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>Enhanced accuracy with patient profile integration.</p>
      </div>
    </aside>
  );
};

export default Sidebar;
