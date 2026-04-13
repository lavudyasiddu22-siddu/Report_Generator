'use client'

import { useState, useEffect, useRef } from 'react'
import Papa from 'papaparse'
import { UploadCloud, CheckCircle, AlertTriangle, Trash2, Edit2, Users, Database } from 'lucide-react'

export default function DataUpload() {
  const [students, setStudents] = useState([]);
  const [dynamicColumns, setDynamicColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadStatus, setUploadStatus] = useState({ show: false, success: false, message: '' });
  const fileInputRef = useRef(null);

  const extractDynamicColumns = (data) => {
    const metadataKeys = ['id', 'name', 'grade', 'attendance', 'status'];
    const allSubjects = new Set();
    data.forEach(student => {
      Object.keys(student).forEach(key => {
        if (!metadataKeys.includes(key) && student[key] !== '') {
          allSubjects.add(key);
        }
      });
    });
    setDynamicColumns(Array.from(allSubjects));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/data');
      const json = await res.json();
      if (json.success) {
        setStudents(json.data);
        extractDynamicColumns(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: async (results) => {
        // Assume lowercasing headers to standardize
        const standardizedData = results.data.map(row => {
          const newRow = { status: 'active' };
          Object.keys(row).forEach(key => {
            newRow[key.toLowerCase().trim()] = row[key];
          });
          return newRow;
        }).filter(row => row.name);

        if (standardizedData.length === 0) {
          setUploadStatus({ show: true, success: false, message: 'No valid records found in CSV (Need "name" column).' });
          return;
        }

        try {
          const res = await fetch('/api/data', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(standardizedData)
          });
          
          if (res.ok) {
            const json = await res.json();
            setStudents(json.data);
            extractDynamicColumns(json.data);
            setUploadStatus({ show: true, success: true, message: `Successfully imported ${standardizedData.length} records!` });
          }
        } catch (error) {
          setUploadStatus({ show: true, success: false, message: 'Server error during upload.' });
        }
        
        fileInputRef.current.value = '';
        setTimeout(() => setUploadStatus({ show: false }), 5000);
      },
      error: () => {
        setUploadStatus({ show: true, success: false, message: 'Failed to parse CSV file.' });
      }
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      const res = await fetch(`/api/data?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        const newData = students.filter(s => s.id !== id);
        setStudents(newData);
        extractDynamicColumns(newData);
      }
    } catch (error) {
      console.error('Failed to delete');
    }
  };

  const handleDeleteAll = async () => {
    if (!students.length) return;
    if (!confirm('Are you sure you want to delete ALL records? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/data?all=true`, { method: 'DELETE' });
      if (res.ok) {
        setStudents([]);
        extractDynamicColumns([]);
      }
    } catch (error) {
      console.error('Failed to delete all');
    }
  };

  return (
    <main style={{ padding: '2.5rem', maxWidth: '1400px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Database size={36} style={{ color: 'var(--color-primary)' }}/> Data Management
        </h1>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2.5fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '600' }}>Import Data (CSV)</h2>
          <div style={{
            border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '3rem 2rem', 
            textAlign: 'center', background: 'var(--color-surface)', cursor: 'pointer', transition: 'border-color 0.2s'
          }} onClick={() => fileInputRef.current?.click()} className="hover-lift">
            <UploadCloud size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Click or drag file</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Upload any CSV. Must include "name" or "Name". Anything else becomes a subject.</p>
            <input type="file" accept=".csv" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload}/>
          </div>
          {uploadStatus.show && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', borderRadius: 'var(--radius-md)', background: uploadStatus.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: `1px solid ${uploadStatus.success ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`, display: 'flex', alignItems: 'center', gap: '0.75rem', color: uploadStatus.success ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {uploadStatus.success ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}<span>{uploadStatus.message}</span>
            </div>
          )}
          <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--color-text-secondary)' }}>Example Dynamic CSV Support:</h4>
            <div style={{ background: 'var(--color-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.85rem', color: '#A1A1AA' }}>
              name,grade,attendance,physics,music,PE<br/>Jane Doe,10,95,88,92,85<br/>John,10,74,65,70,82
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={20} style={{ color: 'var(--color-secondary)' }}/> Current Records
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button 
                onClick={handleDeleteAll} 
                style={{ 
                  background: 'rgba(239, 68, 68, 0.1)', 
                  border: '1px solid rgba(239, 68, 68, 0.2)', 
                  color: 'var(--color-danger)', 
                  padding: '0.4rem 0.8rem', 
                  borderRadius: '20px', 
                  fontSize: '0.85rem', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Trash2 size={14} /> Remove All
              </button>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                {loading ? 'Loading...' : `${students.length} setup`}
              </div>
            </div>
          </div>
          <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--color-border)' }}>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Name</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Grade</th>
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Attendance</th>
                  {/* Map Dynamic Headers */}
                  {dynamicColumns.slice(0, 5).map(col => (
                     <th key={col} style={{ padding: '1rem', fontWeight: '500', color: 'var(--color-text-secondary)', fontSize: '0.9rem', textTransform: 'capitalize' }}>{col}</th>
                  ))}
                  {dynamicColumns.length > 5 && <th style={{ padding: '1rem' }}>...</th>}
                  <th style={{ padding: '1rem', fontWeight: '500', color: 'var(--color-text-secondary)', fontSize: '0.9rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr><td colSpan={5 + dynamicColumns.length} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No records found. Upload a dynamic CSV.</td></tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '1rem', fontWeight: '500' }}>{student.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>{student.grade || '-'}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ 
                          color: (typeof student.attendance === 'string' ? Number(student.attendance.replace('%','')) : student.attendance) >= 75 
                            ? 'var(--color-text-primary)' 
                            : 'var(--color-danger)' 
                        }}>
                          {student.attendance ? (String(student.attendance).includes('%') ? student.attendance : `${student.attendance}%`) : '-'}
                        </span>
                      </td>                      {/* Map Dynamic Values */}
                      {dynamicColumns.slice(0, 5).map(col => (
                         <td key={col} style={{ padding: '1rem' }}>{student[col] !== undefined ? `${student[col]}%` : '-'}</td>
                      ))}
                      {dynamicColumns.length > 5 && <td style={{ padding: '1rem' }}>...</td>}
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                          <button onClick={() => handleDelete(student.id)} style={{ background: 'transparent', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', padding: '0.2rem' }} title="Delete"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
