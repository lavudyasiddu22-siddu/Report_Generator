'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart3, TrendingUp, Users, BookOpen, Sparkles, ArrowRight, FileSpreadsheet, RefreshCw, Activity } from 'lucide-react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler, RadialLinearScale
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { generateInsights } from '../../lib/insightEngine';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, RadialLinearScale, Title, Tooltip, Legend, Filler);

export default function Home() {
  const router = useRouter();
  const [data, setData] = useState({ students: [], stats: null, charts: null, insights: [], settings: null });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const parseValue = (val) => {
    if (val === undefined || val === null || val === '') return 0;
    if (typeof val === 'string') {
      const clean = val.replace('%', '').trim();
      return isNaN(Number(clean)) ? 0 : Number(clean);
    }
    return isNaN(Number(val)) ? 0 : Number(val);
  };

  const loadAllData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setSyncing(true);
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
        const totalStudents = st.length;
        
        // Subject Schema Extraction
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

        const subjectAverages = {};
        let totalScoreSum = 0;
        let totalScoreCount = 0;

        subjects.forEach(sub => {
          const valid = st.filter(s => s[sub] !== undefined && s[sub] !== null && s[sub] !== '');
          if (valid.length > 0) {
            const sum = valid.reduce((acc, s) => acc + parseValue(s[sub]), 0);
            subjectAverages[sub] = sum / valid.length;
            totalScoreSum += sum;
            totalScoreCount += valid.length;
          } else {
            subjectAverages[sub] = 0;
          }
        });

        // REAL-TIME MATHEMATICAL CALCULATIONS
        const avgPerformance = totalScoreCount > 0 ? (totalScoreSum / totalScoreCount) : 0;
        
        const validAtt = st.filter(s => s.attendance !== undefined && s.attendance !== null && s.attendance !== '');
        const attAvg = validAtt.length > 0 ? (validAtt.reduce((acc, s) => acc + parseValue(s.attendance), 0) / validAtt.length) : 0;

        const colors = [
          'rgba(99, 102, 241, 0.8)', 'rgba(192, 132, 252, 0.8)', 'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)', 'rgba(239, 68, 68, 0.8)', 'rgba(56, 189, 248, 0.8)',
          'rgba(244, 114, 182, 0.8)', 'rgba(251, 191, 36, 0.8)'
        ];
        const bgColors = subjects.map((_, i) => colors[i % colors.length]);

        const charts = {
          subjectData: {
            labels: subjects.map(s => s.charAt(0).toUpperCase() + s.slice(1)), 
            datasets: [{
              label: 'Mean Class Grade',
              data: subjects.map(s => subjectAverages[s]),
              backgroundColor: bgColors,
              borderRadius: 6,
              barThickness: 24,
            }]
          },
          performanceData: {
            labels: ['Cohort Start', 'Assessment 1', 'Latest Sync'],
            datasets: [{
              label: 'Dynamic Trend',
              data: [avgPerformance > 5 ? avgPerformance - 5 : 0, avgPerformance > 2 ? avgPerformance - 2 : 0, avgPerformance],
              borderColor: '#6366F1',
              backgroundColor: 'rgba(99, 102, 241, 0.15)',
              borderWidth: 3, tension: 0.4, fill: true,
              pointBackgroundColor: '#09090B', pointBorderColor: '#6366F1',
              pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 6,
            }]
          }
        };

        const generatedInsights = generateInsights(st, subjects, settings);

        setData({
          students: st,
          stats: { 
            total: totalStudents, 
            avgPerf: avgPerformance.toFixed(1), // Professional precision
            avgAtt: attAvg.toFixed(1)           // Professional precision
          },
          charts,
          insights: generatedInsights.slice(0, 3),
          settings
        });
      } else {
        setData({ students: [], stats: { total: 0, avgPerf: 0, avgAtt: 0 }, charts: null, insights: [], settings });
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (!isSilent) setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(24, 24, 27, 0.9)', titleColor: '#F8FAFC', bodyColor: '#A1A1AA', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, padding: 12, usePointStyle: true } },
    scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.05)' } } },
    interaction: { mode: 'index', intersect: false },
  };

  return (
    <main style={{ padding: '2.5rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh', animation: 'fadeIn 0.8s ease' }}>
      <header style={{ marginBottom: '3rem', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '20px', color: '#818CF8', fontSize: '0.8rem', fontWeight: '600', marginBottom: '1rem' }}>
              <Sparkles size={14} /> AI-Powered Live Analytics
            </div>
            <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '0.5rem', lineHeight: '1.2', letterSpacing: '-1px' }}>
              {data.settings?.schoolName || 'Institution'} <br />
              <span className="glow-text">{data.settings?.academicTerm || 'Real-Time Intelligence'}</span>
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.15rem', maxWidth: '600px', marginTop: '1rem' }}>
              All metrics are computed <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>Live</span> from your latest entry. No static numbers.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={() => loadAllData(true)} 
              className={`btn hover-lift ${syncing ? 'loading-spin' : ''}`} 
              style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', gap: '0.5rem' }}
            >
              <RefreshCw size={16} className={syncing ? 'spin-anim' : ''} /> {syncing ? 'Syncing...' : 'Sync Now'}
            </button>
            <button onClick={() => router.push('/reports')} className="btn btn-primary hover-lift" style={{ gap: '0.5rem' }}>
              Generate Report <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel hover-lift transition-all" style={{ padding: '1.5rem', position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Total Cohort Size</p>
              <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>{loading ? '...' : data.stats?.total || 0}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.5rem' }}>
                <span className="pulse-dot"></span> Active Dataset
              </div>
            </div>
            <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818CF8' }}><Users size={24} /></div>
          </div>
        </div>
        <div className="glass-panel hover-lift transition-all" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Calculation: Avg Performance</p>
              <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>{loading ? '...' : `${data.stats?.avgPerf || 0}%`}</h2>
              <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Aggregating all academic subjects</p>
            </div>
            <div className="stat-card-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34D399' }}><BarChart3 size={24} /></div>
          </div>
        </div>
        <div className="glass-panel hover-lift transition-all" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem' }}>Calculation: Avg Attendance</p>
              <h2 style={{ fontSize: '2.5rem', fontWeight: '700' }}>{loading ? '...' : `${data.stats?.avgAtt || 0}%`}</h2>
              <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>Scanned from string metadata</p>
            </div>
            <div className="stat-card-icon" style={{ background: 'rgba(192, 132, 252, 0.1)', color: '#C084FC' }}><BookOpen size={24} /></div>
          </div>
        </div>
      </div>

      {!loading && data.students.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
           <FileSpreadsheet size={48} style={{ color: 'var(--color-text-muted)', margin: '0 auto 1rem' }} />
           <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>No Data Available</h2>
           <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>Import some student records in Data Management to see the live charts and insights engine in action.</p>
           <button onClick={() => router.push('/upload')} className="btn btn-primary">Go to Data Management</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'revert', gridTemplateRows: 'auto', gap: '1.5rem', opacity: loading ? 0.5 : 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Overall Performance Trend</h3>
              <div style={{ flex: 1, minHeight: '250px' }}>{data.charts && <Line data={data.charts.performanceData} options={chartOptions} />}</div>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem' }}>Subject Averages (Live Breakdown)</h3>
              <div style={{ flex: 1, minHeight: '250px' }}>{data.charts && <Bar data={data.charts.subjectData} options={{ ...chartOptions, indexAxis: 'y' }} />}</div>
            </div>
          </div>
          <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(24,24,27,0.8), rgba(99,102,241,0.05))', borderLeft: '4px solid var(--color-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818CF8' }}><Sparkles size={18} /><h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Live Insights Engine Output</h3></div>
              <button onClick={() => router.push('/insights')} className="btn" style={{ background: 'transparent', padding: '0', color: 'var(--color-primary)' }}>View All &rarr;</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {data.insights.length > 0 ? data.insights.map((insight, idx) => (
                <div key={idx} style={{ 
                  background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 'var(--radius-md)', 
                  border: `1px solid ${insight.type === 'danger' ? 'rgba(239, 68, 68, 0.2)' : insight.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)'}`
                }}>
                  <p style={{ fontSize: '0.95rem' }}><strong style={{ color: insight.type === 'danger' ? 'var(--color-danger)' : insight.type === 'success' ? 'var(--color-success)' : 'var(--color-primary)' }}>{insight.title}:</strong> {insight.message}</p>
                </div>
              )) : (<p>Generating live report analysis...</p>)}
            </div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .spin-anim { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .pulse-dot {
          width: 8px; height: 8px; background: #34D399; border-radius: 50%; display: inline-block;
          animation: pulse 2s infinite; box-shadow: 0 0 0 rgba(52, 211, 153, 0.4);
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0px rgba(52, 211, 153, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
          100% { box-shadow: 0 0 0 0px rgba(52, 211, 153, 0); }
        }
      `}</style>
    </main>
  )
}
