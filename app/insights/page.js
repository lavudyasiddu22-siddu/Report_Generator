'use client'

import { useState, useEffect } from 'react'
import { Sparkles, BrainCircuit, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react'
import { generateInsights } from '../../lib/insightEngine';

export default function InsightsEngine() {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAllData() {
      try {
        const [dataRes, settingsRes] = await Promise.all([
          fetch('/api/data'),
          fetch('/api/settings')
        ]);
        
        const dataJson = await dataRes.json();
        const settingsJson = await settingsRes.json();
        
        const settings = settingsJson.success ? settingsJson.settings : {};
        const st = dataJson.success ? dataJson.data : [];

        if (st.length > 0) {
          // Dynamic Subject Extraction
          const metadataKeys = ['id', 'name', 'grade', 'attendance', 'status'];
          const allSubjects = new Set();
          st.forEach(student => {
            Object.keys(student).forEach(key => {
              if (!metadataKeys.includes(key) && student[key] !== '') {
                allSubjects.add(key);
              }
            });
          });
          const subjects = Array.from(allSubjects);
          
          const generated = generateInsights(st, subjects, settings);
          setInsights(generated);
        }
      } catch (err) {
        console.error('Failed to load insights data');
      } finally {
        setLoading(false);
      }
    }
    loadAllData();
  }, []);

  return (
    <main style={{ padding: '2.5rem', maxWidth: '1400px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
      
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <BrainCircuit size={36} style={{ color: '#C084FC' }}/>
          Insights Engine
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem' }}>
          Rule-based analysis evaluating the entirety of the student dataset based on your custom thresholds.
        </p>
      </header>

      {loading ? (
        <p>Analyzing datasets...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {insights.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              No data available to analyze. Please upload student records.
            </div>
          ) : (
            insights.map((insight, idx) => {
              
              let Icon = Sparkles;
              let colorVar = 'var(--color-primary)';
              let bg = 'rgba(99, 102, 241, 0.1)';
              
              if (insight.type === 'danger') {
                Icon = AlertTriangle;
                colorVar = 'var(--color-danger)';
                bg = 'rgba(239, 68, 68, 0.1)';
              } else if (insight.type === 'success') {
                Icon = CheckCircle;
                colorVar = 'var(--color-success)';
                bg = 'rgba(16, 185, 129, 0.1)';
              } else if (insight.type === 'warning') {
                Icon = AlertCircle;
                colorVar = 'var(--color-warning)';
                bg = 'rgba(245, 158, 11, 0.1)';
              }

              return (
                <div key={idx} className="glass-panel" style={{ 
                  padding: '2rem', 
                  display: 'flex', 
                  gap: '1.5rem',
                  borderLeft: `4px solid ${colorVar}`
                }}>
                  <div style={{ 
                    background: bg, 
                    color: colorVar,
                    width: '64px', height: '64px',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={32} />
                  </div>
                  <div style={{ alignSelf: 'center' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: '600', marginBottom: '0.5rem', color: colorVar }}>
                      {insight.title}
                    </h3>
                    <p style={{ color: 'var(--color-text-primary)', fontSize: '1.1rem', lineHeight: '1.6' }}>
                      {insight.message}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

    </main>
  )
}
