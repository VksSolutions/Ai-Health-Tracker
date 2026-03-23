import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import CommunityConnect from './CommunityConnect';

const CommunityHub = ({ user, t }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' or 'donors'

  useEffect(() => {
    if (!db) return;
    const q = query(
      collection(db, 'community_posts'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(posts);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !db || !user) return;
    try {
      await addDoc(collection(db, 'community_posts'), {
        text: newMessage,
        createdAt: serverTimestamp(),
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous User',
        likes: 0
      });
      setNewMessage('');
    } catch (err) {
      console.error(err);
    }
  };

  const renderFeed = () => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column-reverse', gap: '1.5rem', paddingRight: '0.5rem' }}>
        {messages.map((post) => (
          <div key={post.id} className="animate-fade-in" style={{ 
            background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-color)',
            maxWidth: '85%', alignSelf: post.authorId === user.uid ? 'flex-end' : 'flex-start',
            borderBottomRightRadius: post.authorId === user.uid ? '4px' : '16px',
            borderBottomLeftRadius: post.authorId === user.uid ? '16px' : '4px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.75rem' }}>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{post.authorId === user.uid ? 'You' : post.authorName}</span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5 }}>{post.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handlePost} style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', background: 'rgba(0,0,0,0.2)', padding: '0.75rem', borderRadius: '12px' }}>
        <input 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder={t('message_placeholder')}
          style={{ flex: 1, background: 'none', border: 'none', color: 'white', outline: 'none', fontSize: '0.95rem' }}
        />
        <button type="submit" className="btn primary" style={{ padding: '0.5rem 1.5rem' }}>
          {t('post')}
        </button>
      </form>
    </div>
  );

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0', maxWidth: '900px', margin: '0 auto', width: '100%', height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '1.5rem' }}>
        <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem' }}>{t('community')}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.15rem 0 0 0', fontSize: '0.85rem' }}>Connect, share, and find donors near you.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.3rem', borderRadius: '10px' }}>
            <button 
              onClick={() => setActiveTab('feed')}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', background: activeTab === 'feed' ? 'var(--primary)' : 'transparent', color: activeTab === 'feed' ? 'white' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.85rem', fontWeight: 600 }}
            >
              Feed
            </button>
            <button 
              onClick={() => setActiveTab('donors')}
              style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', background: activeTab === 'donors' ? 'var(--primary)' : 'transparent', color: activeTab === 'donors' ? 'white' : 'var(--text-secondary)', cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.85rem', fontWeight: 600 }}
            >
              Donors
            </button>
          </div>
        </div>

        {loading && activeTab === 'feed' ? (
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="typing-indicator"><span></span><span></span><span></span></div>
          </div>
        ) : (
          activeTab === 'feed' ? renderFeed() : <CommunityConnect user={user} t={t} embedded={true} />
        )}
      </div>
    </div>
  );
};

export default CommunityHub;
