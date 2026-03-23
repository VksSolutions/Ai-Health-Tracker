import React from 'react';

const Footer = () => {
  return (
    <footer style={{ 
      padding: '1rem 0', 
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexShrink: 0,
      opacity: 0.6
    }}>
      <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
        &copy; {new Date().getFullYear()} NeuroDiagnostix AI.
      </div>
      
      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem' }}>
        <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Privacy Policy</a>
        <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Terms of Service</a>
        <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Medical Disclaimer</a>
        <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Support</a>
      </div>
    </footer>
  );
};

export default Footer;
