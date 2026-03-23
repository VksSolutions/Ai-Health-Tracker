import React, { useState } from 'react';
import SymptomChecker from './SymptomChecker';
import ImageScanner from './ImageScanner';
import ResultsDisplay from './ResultsDisplay';
import { analyzeSymptoms, analyzeImage } from '../services/aiService';
import { db } from '../firebase';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';

const resizeImageToBase64 = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 300;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

const Dashboard = ({ user, activeProfile, activeProfileName, t, language }) => {
  const [activeTab, setActiveTab] = useState('symptoms'); // 'symptoms' or 'scan'
  const [results, setResults] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleAnalysis = async (data, type) => {
    setIsProcessing(true);
    setResults(null);
    setErrorMsg(null);
    
    try {
      let augmentedData = data;
      let symptomsInputText = type === 'text' ? data : "Image Scan";
      let base64Image = null;
      let profileData = null;

      if (type === 'image') {
        base64Image = await resizeImageToBase64(data);
      }

      // Inject Medical Profile Context
      if (db && user) {
        try {
          const profileDoc = activeProfile === 'self'
            ? doc(db, 'users', user.uid, 'profile', 'data')
            : doc(db, 'users', user.uid, 'profiles', activeProfile);
          
          const profileSnap = await getDoc(profileDoc);
          if (profileSnap.exists()) {
            profileData = profileSnap.data();
            const profileContext = `[PATIENT PROFILE: Age: ${profileData.age}, Gender: ${profileData.gender}, Allergies: ${profileData.allergies}, Conditions: ${profileData.conditions}]`;
            
            if (type === 'text') {
              augmentedData = `${profileContext}\n\nCurrent Symptoms: ${data}`;
            }
          }
        } catch (e) {
          console.error("Profile context could not be loaded:", e);
        }
      }

      let aiResponse;
      if (type === 'text') {
        aiResponse = await analyzeSymptoms(augmentedData);
      } else if (type === 'image') {
        aiResponse = await analyzeImage(augmentedData); // Pass unmodified image file
      }
      
      const finalResults = {
        type: type,
        symptomsInput: symptomsInputText,
        imageUrl: base64Image,
        profile: profileData,
        findings: aiResponse?.findings || ['No specific findings detected.'],
        confidence: aiResponse?.confidence || 'N/A',
        medicines: aiResponse?.medicines || [],
        recommendation: aiResponse?.recommendation || 'Please consult with a healthcare professional.',
        createdAt: new Date().toISOString()
      };
      
      setResults(finalResults);
      
      // Save analysis to History Vault
      if (db && user) {
        try {
          const historyRef = activeProfile === 'self'
            ? collection(db, 'users', user.uid, 'history')
            : collection(db, 'users', user.uid, 'profiles', activeProfile, 'history');
          await addDoc(historyRef, finalResults);
        } catch (e) {
          console.error("Failed to save to history vault:", e);
        }
      }
      
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred during AI analysis.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setErrorMsg(null);
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1, overflow: 'hidden' }}>
      <header style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '12px' }}>
          <button 
            className={`btn ${activeTab === 'symptoms' ? 'primary' : ''}`}
            onClick={() => setActiveTab('symptoms')}
            style={{ borderRadius: '8px', border: 'none' }}
          >
            {t('symptoms')}
          </button>
          <button 
            className={`btn ${activeTab === 'scan' ? 'primary' : ''}`}
            onClick={() => setActiveTab('scan')}
            style={{ borderRadius: '8px', border: 'none' }}
          >
            {t('scan_report')}
          </button>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', gap: '2rem', minHeight: 0 }}>
        <div style={{ flex: '1 1 60%', display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingRight: '1rem' }}>
          {activeTab === 'symptoms' ? (
            <SymptomChecker onSubmit={(data) => handleAnalysis(data, 'text')} isProcessing={isProcessing} t={t} currentLanguage={language} />
          ) : (
            <ImageScanner onScan={(file) => handleAnalysis(file, 'image')} isProcessing={isProcessing} t={t} />
          )}
        </div>

        {/* Right Side - Results */}
        <div style={{ flex: '1 1 40%', display: 'flex', flexDirection: 'column' }}>
          {errorMsg && (
            <div className="animate-fade-in" style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: '8px', marginBottom: '1rem', flexShrink: 0 }}>
              <strong>Error:</strong> {errorMsg}
            </div>
          )}
          <ResultsDisplay 
            user={user} 
            activeProfile={activeProfile} 
            activeProfileName={activeProfileName} 
            results={results} 
            isProcessing={isProcessing} 
            onReset={handleReset} 
            t={t} 
            db={db} 
          />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
