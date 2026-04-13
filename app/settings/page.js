'use client'

import { useState, useEffect } from 'react'
import { Settings as SettingsIcon, Save, Moon, Sun, Lock, Trash2, AlertTriangle, DownloadCloud } from 'lucide-react'

export default function Settings() {
  const [settings, setSettings] = useState({
    schoolName: '',
    academicTerm: '',
    attendanceThreshold: 75,
    excellenceThreshold: 85
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);


  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings');
        const json = await res.json();
        if (json.success) {
          setSettings(json.settings);
        }
      } catch (err) {
        console.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      const json = await res.json();
      if (json.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: name.includes('Threshold') ? Number(value) : value
    }));
  };



  const handleBackup = async () => {
    try {
      const [dataRes, settingsRes] = await Promise.all([
        fetch('/api/data'),
        fetch('/api/settings')
      ]);
      const dataJson = await dataRes.json();
      const settingsJson = await settingsRes.json();
      
      const combinedBackup = {
        timestamp: new Date().toISOString(),
        students: dataJson.success ? dataJson.data : [],
        settings: settingsJson.success ? settingsJson.settings : {}
      };
      
      const blob = new Blob([JSON.stringify(combinedBackup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Automated_Report_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to generate backup', err);
      alert('Failed to generate backup.');
    }
  };

  const handleReset = async () => {
    if (confirm('DANGER: Are you sure you want to completely erase the database and reset the system?')) {
      try {
        await fetch('/api/data?all=true', { method: 'DELETE' });
        
        const defaultSettings = {
          schoolName: '',
          academicTerm: '',
          attendanceThreshold: 75,
          excellenceThreshold: 85
        };
        
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(defaultSettings)
        });
        
        setSettings(defaultSettings);
        alert('System has been completely factory reset.');
        window.location.reload();
      } catch (err) {
        console.error('Factory reset failed', err);
        alert('Failed to execute factory reset.');
      }
    }
  };

  if (loading) return <main style={{ padding: '2.5rem', textAlign: 'center' }}>Loading Configuration...</main>;

  return (
    <main style={{ padding: '2.5rem', maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
      
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <SettingsIcon size={36} style={{ color: 'var(--color-primary)' }}/>
          System Configuration
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem' }}>
          Manage your application preferences, grading scales, and administrative features.
        </p>
      </header>

      <div style={{ display: 'grid', gap: '2rem' }}>
        
        {/* Profile / School Setup */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '600', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
            Institution Profile
          </h2>
          <form onSubmit={handleSave} style={{ display: 'grid', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>School / Organization Name</label>
                <input 
                  type="text" 
                  name="schoolName"
                  value={settings.schoolName}
                  onChange={handleChange}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'white', padding: '0.8rem', borderRadius: 'var(--radius-md)' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>Academic Term (Custom Name)</label>
                <input 
                  type="text" 
                  name="academicTerm"
                  placeholder="e.g. Semester 1, Winter 2024, Session B"
                  value={settings.academicTerm}
                  onChange={handleChange}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--color-border)', color: 'white', padding: '0.8rem', borderRadius: 'var(--radius-md)' }} 
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-primary" type="submit" disabled={saving} style={{ gap: '0.5rem' }}>
                <Save size={16} /> {saving ? 'Saving...' : success ? 'Saved!' : 'Save Configurations'}
              </button>
            </div>
          </form>
        </section>

        {/* Themes and Rules */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '600', paddingBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
            Insights Rules Engine
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Configure the thresholds that trigger automated insights and PDF badges.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.95rem' }}>Attendance Critical Warning</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>&lt;</span>
                  <input 
                    type="number" 
                    name="attendanceThreshold"
                    value={settings.attendanceThreshold}
                    onChange={handleChange}
                    style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--color-border)', color: 'white', padding: '0.4rem', width: '60px', borderRadius: '4px', textAlign: 'center' }} 
                  />
                  <span style={{ color: 'var(--color-text-muted)' }}>%</span>
                </div>
             </div>
             
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.95rem' }}>Excellence Indicator</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>&gt;</span>
                  <input 
                    type="number" 
                    name="excellenceThreshold"
                    value={settings.excellenceThreshold}
                    onChange={handleChange}
                    style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--color-border)', color: 'white', padding: '0.4rem', width: '60px', borderRadius: '4px', textAlign: 'center' }} 
                  />
                  <span style={{ color: 'var(--color-text-muted)' }}>%</span>
                </div>
             </div>
          </div>
        </section>


        {/* Danger Zone */}
        <section className="glass-panel" style={{ padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '600', paddingBottom: '1rem', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20}/> Danger Zone
          </h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontWeight: '600', marginBottom: '0.2rem' }}>Export Complete Database</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Download a raw JSON backup of all student and analytical data.</p>
            </div>
            <button className="btn" onClick={handleBackup} style={{ background: 'rgba(255,255,255,0.05)', color: 'white', gap: '0.5rem', cursor: 'pointer' }}>
              <DownloadCloud size={16} /> Backup Data
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
            <div>
              <h3 style={{ fontWeight: '600', marginBottom: '0.2rem', color: 'var(--color-danger)' }}>Wipe Application Data</h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Permanently remove all students, settings, and generated reports from the system.</p>
            </div>
            <button className="btn" onClick={handleReset} style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.3)', gap: '0.5rem' }}>
              <Trash2 size={16} /> Factory Reset
            </button>
          </div>
        </section>

      </div>
    </main>
  )
}
