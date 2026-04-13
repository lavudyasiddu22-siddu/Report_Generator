'use client'

import { useState, useEffect, useRef } from 'react'
import { FileDown, FileText, User, Users, Activity } from 'lucide-react'
import {
  Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, BarElement, CategoryScale, LinearScale
} from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

export default function ReportsGenerator() {
  const [students, setStudents] = useState([]);
  const [settings, setSettings] = useState(null);
  const [reportType, setReportType] = useState('individual'); // 'individual' or 'class'
  const [classFormat, setClassFormat] = useState('summary');
  const [individualFormat, setIndividualFormat] = useState('summary');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [reportTheme, setReportTheme] = useState('#6366F1'); // Default Indigo
  const reportRef = useRef(null);

  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16) || 99;
    const g = parseInt(hex.slice(3, 5), 16) || 102;
    const b = parseInt(hex.slice(5, 7), 16) || 241;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const metadataKeys = ['id', 'name', 'grade', 'attendance', 'status'];

  useEffect(() => {
    async function loadAllData() {
      try {
        const [dataRes, settingsRes] = await Promise.all([
          fetch('/api/data'),
          fetch('/api/settings')
        ]);
        
        const dataJson = await dataRes.json();
        const settingsJson = await settingsRes.json();
        
        setStudents(dataJson.success ? dataJson.data : []);
        setSettings(settingsJson.success ? settingsJson.settings : null);
      } finally {
        setLoading(false);
      }
    }
    loadAllData();
  }, []);

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const getDynamicSubjects = (dataObj) => {
    if (!dataObj) return [];
    return Object.keys(dataObj).filter(k => !metadataKeys.includes(k) && dataObj[k] !== '');
  };

  const dynamicSubjects = selectedStudent ? getDynamicSubjects(selectedStudent) : [];

  const handleExportPDF = async (filename) => {
    if (!reportRef.current) return;
    try {
      // Fix html2canvas clipping top when user scrolls down
      const originalScrollY = window.scrollY;
      window.scrollTo(0, 0);

      const originalOverflow = reportRef.current.style.overflow;
      const originalTextRendering = reportRef.current.style.textRendering;
      const originalLetterSpacing = reportRef.current.style.letterSpacing;
      
      reportRef.current.style.overflow = 'visible';
      // Force standard font rendering to prevent text merging like "AutomatedAcademy"
      reportRef.current.style.textRendering = 'optimizeLegibility'; 
      reportRef.current.style.letterSpacing = '0.02em';

      const canvas = await html2canvas(reportRef.current, { 
        scale: 2, 
        backgroundColor: '#FFFFFF',
        useCORS: true,
        scrollY: 0,
        x: 0,
        y: 0,
        windowWidth: document.documentElement.scrollWidth,
        onclone: (document) => {
          // Additional safety: ensure texts and spaces don't collapse in cloned DOM
          const elements = document.querySelectorAll('*');
          elements.forEach(el => {
             if(el.style) el.style.fontVariantLigatures = 'none';
          });
        }
      });
      
      reportRef.current.style.overflow = originalOverflow;
      reportRef.current.style.textRendering = originalTextRendering;
      reportRef.current.style.letterSpacing = originalLetterSpacing;
      window.scrollTo(0, originalScrollY); // Restore scroll

      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Calculate exact dimensions so the PDF cleanly hugs the report UI (no weird A4 empty space)
      const pxToMm = 0.264583;
      const pdfWidth = canvas.width * pxToMm;
      const pdfHeight = canvas.height * pxToMm;

      const pdf = new jsPDF({
        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${filename}.pdf`);
    } catch (e) {
      console.error('PDF Export Error:', e);
    }
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: { r: { grid: { color: 'rgba(0,0,0,0.1)' }, angleLines: { color: 'rgba(0,0,0,0.1)' }, pointLabels: { color: '#6B7280' }, ticks: { display: false } } },
    plugins: { legend: { display: false } }
  };

  // --- Class Report Computations ---
  const allDynamicSubjects = new Set();
  students.forEach(st => {
    getDynamicSubjects(st).forEach(sub => allDynamicSubjects.add(sub));
  });
  const classSubjects = Array.from(allDynamicSubjects);

  const classAverages = {};
  classSubjects.forEach(sub => {
    const valid = students.filter(s => s[sub] !== undefined && s[sub] !== '').map(s => Number(s[sub].toString().replace('%','')));
    classAverages[sub] = valid.length > 0 ? (valid.reduce((a,b)=>a+b,0) / valid.length).toFixed(1) : 0;
  });

  const validAtt = students.filter(s => s.attendance !== undefined && s.attendance !== '').map(s => Number(s.attendance.toString().replace('%', '')));
  const classAttendance = validAtt.length > 0 ? (validAtt.reduce((a,b)=>a+b,0) / validAtt.length).toFixed(1) : 0;

  const sortedSubjects = classSubjects.map(sub => ({ sub, avg: Number(classAverages[sub]) })).sort((a,b) => b.avg - a.avg);
  const topSubject = sortedSubjects[0] || { sub: 'N/A', avg: 0 };
  const bottomSubject = sortedSubjects[sortedSubjects.length - 1] || { sub: 'N/A', avg: 0 };

  const renderIndividualFormat = () => {
    if (!selectedStudent) return null;
    
    const sortedStudentSubjects = dynamicSubjects.map(sub => ({ sub, score: Number(String(selectedStudent[sub]).replace('%','')) })).sort((a,b) => b.score - a.score);
    const highestSub = sortedStudentSubjects[0] || { sub: 'N/A', score: 0 };
    const lowestSub = sortedStudentSubjects[sortedStudentSubjects.length - 1] || { sub: 'N/A', score: 0 };
    const avgScore = sortedStudentSubjects.length > 0 ? (sortedStudentSubjects.reduce((acc, curr) => acc + curr.score, 0) / sortedStudentSubjects.length).toFixed(1) : 0;

    const studentHeader = (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: '3rem', background: '#F9FAFB', padding: '1.5rem', borderRadius: '8px' }}>
        <div>
          <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Student Name</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>{selectedStudent.name}</p>
        </div>
        <div>
          <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Grade / Year</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>Grade {selectedStudent.grade || 'N/A'}</p>
        </div>
      </div>
    );

    const gradesTable = (
      <div>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#111827' }}>Subject Grades</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            {dynamicSubjects.map((sub) => (
              <tr key={sub} style={{ borderBottom: '1px solid #E5E7EB' }}>
                <td style={{ padding: '0.75rem 0', color: '#6B7280', textTransform: 'capitalize' }}>{sub}</td>
                <td style={{ padding: '0.75rem 0', textAlign: 'right', fontWeight: 'bold', color: '#111827' }}>
                  {String(selectedStudent[sub]).replace('%', '')}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {selectedStudent.attendance !== undefined && (
          <div style={{ marginTop: '2rem', background: hexToRgba(reportTheme, 0.1), padding: '1rem', borderRadius: '8px', borderLeft: `3px solid ${reportTheme}` }}>
            <p style={{ color: '#6B7280', fontSize: '0.9rem' }}>Attendance Rate</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: reportTheme }}>
              {String(selectedStudent.attendance).replace('%', '')}%
            </p>
          </div>
        )}
      </div>
    );

    const radarChart = (
      <div style={{ height: '300px' }}>
        {dynamicSubjects.length > 2 ? (
          <Radar 
            data={{
              labels: dynamicSubjects.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
              datasets: [{
                data: dynamicSubjects.map(sub => Number(String(selectedStudent[sub]).replace('%',''))),
                backgroundColor: hexToRgba(reportTheme, 0.4),
                borderColor: reportTheme,
                borderWidth: 2,
              }]
            }} 
            options={radarOptions} 
          />
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', textAlign: 'center' }}>
            Not enough data points for Radar Chart<br/>(Need 3+ subjects)
          </div>
        )}
      </div>
    );

    const barChart = (
      <div style={{ height: '300px', width: '100%' }}>
         <Bar 
           data={{
             labels: dynamicSubjects.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
             datasets: [{
               label: 'Score %',
               data: dynamicSubjects.map(sub => Number(String(selectedStudent[sub]).replace('%',''))),
               backgroundColor: 'rgba(16, 185, 129, 0.6)',
               borderColor: 'var(--color-success)',
               borderWidth: 1,
               borderRadius: 4
             }]
           }}
           options={{
             responsive: true, maintainAspectRatio: false,
             scales: { 
               y: { beginAtZero: true, max: 100, grid: { color: '#E5E7EB' }, ticks: { color: '#6B7280' } }, 
               x: { grid: { display: false }, ticks: { color: '#6B7280' } } 
             },
             plugins: { legend: { display: false }, tooltip: { backgroundColor: '#FFFFFF', titleColor: '#111827', bodyColor: '#6B7280', borderColor: '#E5E7EB', borderWidth: 1 } }
           }}
         />
      </div>
    );

    const narrativeText = (
      <div style={{ background: '#F9FAFB', padding: '2.5rem', borderRadius: '8px', lineHeight: '1.8', fontSize: '1.1rem', color: '#374151', border: '1px solid #E5E7EB' }}>
        <p style={{ marginBottom: '1.5rem' }}>
          <strong style={{ color: '#111827' }}>{selectedStudent.name}</strong> is currently enrolled in <strong style={{ color: '#111827' }}>Grade {selectedStudent.grade || 'N/A'}</strong>. 
          Their attendance rate this term is recorded at <strong style={{ color: '#111827' }}>{String(selectedStudent.attendance || '0').replace('%', '')}%</strong>.
        </p>
        <p style={{ marginBottom: '1.5rem' }}>
          Across <strong style={{ color: '#111827' }}>{dynamicSubjects.length}</strong> academic subjects, {selectedStudent.name} achieved an average score of <strong style={{ color: '#111827' }}>{avgScore}%</strong>. 
          Their highest performance was in <strong style={{ color: '#111827' }}>{highestSub.sub.charAt(0).toUpperCase() + highestSub.sub.slice(1)}</strong>, where they secured a score of <strong style={{ color: '#111827' }}>{highestSub.score}%</strong>.
        </p>
        {dynamicSubjects.length > 1 && (
          <p>
            Conversely, supplementary focus may be beneficial in <strong style={{ color: '#111827' }}>{lowestSub.sub.charAt(0).toUpperCase() + lowestSub.sub.slice(1)}</strong>, 
            which currently stands at <strong style={{ color: '#111827' }}>{lowestSub.score}%</strong>. Continued engagement and dedicated study habits are encouraged 
            to foster consistent academic growth.
          </p>
        )}
      </div>
    );

    switch(individualFormat) {
      case 'summary':
        return (
          <>
            {studentHeader}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(300px, 1.5fr)', gap: '2rem' }}>
              {gradesTable}
              {radarChart}
            </div>
          </>
        );
      case 'tabular':
        return (
          <>
            {studentHeader}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '8px' }}>
              {gradesTable}
            </div>
          </>
        );
      case 'graphical':
        return (
          <>
            {studentHeader}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
               <div style={{ padding: '1.5rem', background: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                 <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#111827' }}>Performance Distribution</h3>
                 {barChart}
               </div>
               <div style={{ padding: '1.5rem', background: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                 <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#111827' }}>Skill Radar</h3>
                 {radarChart}
               </div>
            </div>
          </>
        );
      case 'narrative':
        return (
          <>
            {studentHeader}
            {narrativeText}
          </>
        );
      case 'detailed':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            {studentHeader}
            <div>
               <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Executive Narrative</h3>
               {narrativeText}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(300px, 1.5fr)', gap: '2rem' }}>
               <div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Subject Grades</h3>
                  {gradesTable}
               </div>
               <div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Skill Radar</h3>
                  {radarChart}
               </div>
            </div>
            <div>
               <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Performance Distribution</h3>
               {barChart}
            </div>
          </div>
        );
      default:
        return (
          <>
            {studentHeader}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(300px, 1.5fr)', gap: '2rem' }}>
              {gradesTable}
              {radarChart}
            </div>
          </>
        );
    }
  };

  const renderClassFormat = () => {
    const summaryKPIs = (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
         <div style={{ background: '#F9FAFB', padding: '1.5rem', borderRadius: '8px', borderLeft: `3px solid ${reportTheme}`, borderRight: '1px solid #E5E7EB', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
            <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Students Enrolled</p>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{students.length}</h3>
         </div>
         <div style={{ background: '#F9FAFB', padding: '1.5rem', borderRadius: '8px', borderLeft: '3px solid var(--color-success)', borderRight: '1px solid #E5E7EB', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
            <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Cohort Avg Attendance</p>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-success)' }}>{classAttendance}%</h3>
         </div>
         <div style={{ background: '#F9FAFB', padding: '1.5rem', borderRadius: '8px', borderLeft: '3px solid var(--color-secondary)', borderRight: '1px solid #E5E7EB', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
            <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Total Analyzed Subjects</p>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{classSubjects.length}</h3>
         </div>
      </div>
    );

    const summaryBars = (
        <div>
           <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#111827' }}>Aggregated Subject Averages</h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
             {classSubjects.map((sub) => {
               const validScore = Number(classAverages[sub]);
               const barWidth = validScore; 
               const color = validScore >= (settings?.excellenceThreshold || 80) ? 'var(--color-success)' : validScore < (settings?.attendanceThreshold || 70) ? 'var(--color-danger)' : 'var(--color-warning)';
               return (
                 <div key={sub} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 60px', alignItems: 'center', gap: '1rem', background: '#F9FAFB', padding: '0.75rem', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                   <span style={{ textTransform: 'capitalize', color: '#6B7280' }}>{sub}</span>
                   <div style={{ width: '100%', height: '8px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                     <div style={{ width: `${barWidth}%`, height: '100%', background: color, borderRadius: '4px' }}></div>
                   </div>
                   <span style={{ fontWeight: 'bold', textAlign: 'right', color: '#111827' }}>{validScore}%</span>
                 </div>
               )
             })}
           </div>
        </div>
    );

    const tabularFormat = (
      <div style={{ overflowX: 'auto', background: '#FFFFFF', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              <th style={{ padding: '1rem', color: '#6B7280' }}>Name</th>
              <th style={{ padding: '1rem', color: '#6B7280' }}>Grade</th>
              <th style={{ padding: '1rem', color: '#6B7280' }}>Att %</th>
              {classSubjects.map(sub => (
                <th key={sub} style={{ padding: '1rem', color: '#6B7280', textTransform: 'capitalize' }}>{sub}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s, idx) => (
              <tr key={s.id} style={{ borderBottom: idx < students.length - 1 ? '1px solid #E5E7EB' : 'none' }}>
                <td style={{ padding: '1rem', fontWeight: '500', color: '#111827' }}>{s.name}</td>
                <td style={{ padding: '1rem', color: '#4B5563' }}>{s.grade || '-'}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ color: Number(String(s.attendance||0).replace('%','')) >= (settings?.attendanceThreshold||75) ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    {String(s.attendance || '-').replace('%', '')}%
                  </span>
                </td>
                {classSubjects.map(sub => (
                  <td key={sub} style={{ padding: '1rem', color: '#111827' }}>{s[sub] ? `${String(s[sub]).replace('%','')}%` : '-'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

    const graphicalFormat = (
      <div style={{ height: '350px', padding: '1.5rem', background: '#F9FAFB', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
         <Bar 
           data={{
             labels: classSubjects.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
             datasets: [{
               label: 'Class Average %',
               data: classSubjects.map(sub => classAverages[sub]),
               backgroundColor: hexToRgba(reportTheme, 0.6),
               borderColor: reportTheme,
               borderWidth: 1,
               borderRadius: 4
             }]
           }}
           options={{
             responsive: true, maintainAspectRatio: false,
             scales: { 
               y: { beginAtZero: true, max: 100, grid: { color: '#E5E7EB' }, ticks: { color: '#6B7280' } }, 
               x: { grid: { display: false }, ticks: { color: '#6B7280' } } 
             },
             plugins: { legend: { display: false }, tooltip: { backgroundColor: '#FFFFFF', titleColor: '#111827', bodyColor: '#6B7280', borderColor: '#E5E7EB', borderWidth: 1 } }
           }}
         />
      </div>
    );

    const narrativeText = (
      <div style={{ background: '#F9FAFB', padding: '2.5rem', borderRadius: '8px', lineHeight: '1.8', fontSize: '1.1rem', color: '#374151', border: '1px solid #E5E7EB' }}>
        <p style={{ marginBottom: '1.5rem' }}>
          For the current academic term, a total of <strong style={{ color: '#111827' }}>{students.length}</strong> students are incorporated within this cohort. 
          The overall average attendance rate stands at a consistent <strong style={{ color: '#111827' }}>{classAttendance}%</strong>.
        </p>
        <p style={{ marginBottom: '1.5rem' }}>
          Academic performance across <strong style={{ color: '#111827' }}>{classSubjects.length}</strong> dynamic subjects has been systematically evaluated. 
          The cohort's strongest designated subject is <strong style={{ color: '#111827' }}>{topSubject.sub.charAt(0).toUpperCase() + topSubject.sub.slice(1)}</strong>, accumulating an outstanding aggregate average of <strong style={{ color: '#111827' }}>{topSubject.avg}%</strong>.
        </p>
        {classSubjects.length > 1 && (
          <p>
            Conversely, the subject demonstrating the lowest proficiency index is <strong style={{ color: '#111827' }}>{bottomSubject.sub.charAt(0).toUpperCase() + bottomSubject.sub.slice(1)}</strong>, 
            currently tracking at <strong style={{ color: '#111827' }}>{bottomSubject.avg}%</strong>. Proactive educational interventions might be strategically 
            beneficial in this domain to ensure balanced cognitive development across the curriculum.
          </p>
        )}
      </div>
    );

    const dashboardCards = (
       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
         <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '8px' }}>
           <h4 style={{ color: 'var(--color-success)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
             <Activity size={18}/> Top Performing Subject
           </h4>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
             <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{topSubject.sub.charAt(0).toUpperCase() + topSubject.sub.slice(1)}</span>
             <span style={{ fontSize: '1.25rem', color: 'var(--color-success)', paddingBottom: '0.3rem' }}>({topSubject.avg}%)</span>
           </div>
         </div>
         <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1.5rem', borderRadius: '8px' }}>
           <h4 style={{ color: 'var(--color-danger)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: '500' }}>
             <Activity size={18}/> Highest Priority Area
           </h4>
           <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
             <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827' }}>{bottomSubject.sub.charAt(0).toUpperCase() + bottomSubject.sub.slice(1)}</span>
             <span style={{ fontSize: '1.25rem', color: 'var(--color-danger)', paddingBottom: '0.3rem' }}>({bottomSubject.avg}%)</span>
           </div>
         </div>
       </div>
    );

    switch(classFormat) {
      case 'tabular':
        return tabularFormat;
      case 'summary':
        return <>{summaryKPIs}{summaryBars}</>;
      case 'graphical':
        return <>{summaryKPIs}{graphicalFormat}</>;
      case 'dashboard':
        return <>{summaryKPIs}{dashboardCards}<div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: '2rem' }}>{summaryBars}{graphicalFormat}</div></>;
      case 'narrative':
        return narrativeText;
      case 'detailed':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
            <section>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Executive Narrative</h3>
              {narrativeText}
            </section>
            <section>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Performance Dashboard</h3>
              {dashboardCards}
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: '2rem' }}>
                <div style={{ background: 'transparent' }}>{summaryBars}</div>
                <div style={{ background: 'transparent' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#111827' }}>Distribution View</h3>
                    {graphicalFormat}
                </div>
              </div>
            </section>
            <section>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: reportTheme, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>Comprehensive Tabular Data</h3>
              {tabularFormat}
            </section>
          </div>
        );
      default:
        return <>{summaryKPIs}{summaryBars}</>;
    }
  };

  return (
    <main style={{ padding: '2.5rem', maxWidth: '1400px', margin: '0 auto', animation: 'fadeIn 0.5s ease' }}>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <FileText size={36} style={{ color: 'var(--color-primary)' }}/>
            Report Generator
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem' }}>
            Generate and export various types of performance reports.
          </p>
        </div>
      </header>

      {/* Top Report Type Selector */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => setReportType('individual')}
            style={{
              background: reportType === 'individual' ? 'var(--color-primary)' : 'transparent',
              color: reportType === 'individual' ? 'white' : 'var(--color-text-secondary)',
              border: reportType === 'individual' ? 'none' : '1px solid var(--color-border)',
              padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', transition: 'all 0.2s'
            }}
          >
            <User size={18} /> Individual Student
          </button>
          <button 
            onClick={() => setReportType('class')}
            style={{
              background: reportType === 'class' ? 'var(--color-secondary)' : 'transparent',
              color: reportType === 'class' ? 'white' : 'var(--color-text-secondary)',
              border: reportType === 'class' ? 'none' : '1px solid var(--color-border)',
              padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '500', transition: 'all 0.2s'
            }}
          >
            <Users size={18} /> Class Overview Report
          </button>
        </div>
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>Format:</span>
          {reportType === 'class' ? (
            <select
              value={classFormat}
              onChange={(e) => setClassFormat(e.target.value)}
              style={{
                background: '#18181B', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)', 
                padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', outline: 'none',
                fontSize: '0.95rem', minWidth: '180px'
              }}
            >
              <option value="tabular">Tabular Report</option>
              <option value="summary">Summary Report</option>
              <option value="detailed">Detailed Report</option>
              <option value="graphical">Graphical (Visual) Report</option>
              <option value="dashboard">Dashboard Report</option>
              <option value="narrative">Narrative (Text-Based) Report</option>
            </select>
          ) : (
            <select
              value={individualFormat}
              onChange={(e) => setIndividualFormat(e.target.value)}
              style={{
                background: '#18181B', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)', 
                padding: '0.6rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', outline: 'none',
                fontSize: '0.95rem', minWidth: '180px'
              }}
            >
              <option value="summary">Summary Report</option>
              <option value="tabular">Tabular Report</option>
              <option value="graphical">Graphical (Visual) Report</option>
              <option value="narrative">Narrative (Text-Based) Report</option>
              <option value="detailed">Detailed Report</option>
            </select>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: reportType === 'individual' ? '300px 1fr' : '1fr', gap: '2rem' }}>
        
        {reportType === 'individual' && (
          <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem' }}>Select Student</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {loading ? <p>Loading...</p> : students.map(s => (
                <button 
                  key={s.id} 
                  onClick={() => setSelectedStudentId(s.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem',
                    background: selectedStudentId === s.id ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                    color: selectedStudentId === s.id ? 'white' : 'var(--color-text-primary)',
                    border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.2s'
                  }}
                >
                  <User size={16} />{s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- INDIVIDUAL REPORT FORMAT ---------------- */}
        {reportType === 'individual' && (
          selectedStudent ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Accent Color:</span>
                  <input 
                    type="color" 
                    value={reportTheme} 
                    onChange={(e) => setReportTheme(e.target.value)} 
                    style={{ cursor: 'pointer', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '4px', height: '36px', padding: '0 4px' }}
                  />
                </div>
                <button onClick={() => handleExportPDF(`Student_Report_${selectedStudent.name.replace(' ', '_')}`)} className="btn btn-primary">
                  <FileDown size={16} style={{ marginRight: '0.5rem' }}/> Export Report PDF
                </button>
              </div>
              
              <div ref={reportRef} style={{ background: '#FFFFFF', padding: '3rem', borderRadius: 'var(--radius-lg)', border: '1px solid #E5E7EB', color: '#111827' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '2rem' }}>
                  <h2 style={{ fontSize: '2rem', color: '#111827', marginBottom: '0.5rem' }}>{settings?.schoolName || 'Automated Academy'}</h2>
                  <p style={{ color: '#6B7280', textTransform: 'capitalize' }}>Official Student Academic Report ({individualFormat} Format) - {settings?.academicTerm || ''}</p>
                </div>
                
                {renderIndividualFormat()}
                
              </div>
            </div>
          ) : (
            <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: 'var(--color-text-muted)' }}>
              Select a student from the sidebar to generate their report card.
            </div>
          )
        )}

        {/* ---------------- CLASS OVERVIEW REPORT FORMAT ---------------- */}
        {reportType === 'class' && (
          <div>
             <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', fontWeight: 500 }}>Accent Color:</span>
                  <input 
                    type="color" 
                    value={reportTheme} 
                    onChange={(e) => setReportTheme(e.target.value)} 
                    style={{ cursor: 'pointer', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '4px', height: '36px', padding: '0 4px' }}
                  />
                </div>
              <button 
                onClick={() => handleExportPDF(`Macro_Class_Overview_Report`)} 
                className="btn btn-primary" 
                style={{ background: 'var(--color-secondary)' }}
              >
                <FileDown size={16} style={{ marginRight: '0.5rem' }}/> Export Class PDF
              </button>
            </div>

            <div ref={reportRef} style={{ background: '#FFFFFF', padding: '3rem', borderRadius: 'var(--radius-lg)', border: '1px solid #E5E7EB', color: '#111827' }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem', borderBottom: '1px solid #E5E7EB', paddingBottom: '2rem' }}>
                  <h2 style={{ fontSize: '2rem', color: '#111827', marginBottom: '0.5rem' }}>{settings?.schoolName || 'Automated Academy'}</h2>
                  <p style={{ color: '#6B7280', textTransform: 'capitalize' }}>Class Overview Report ({classFormat} Format) - {settings?.academicTerm || ''}</p>
                </div>
                
                {renderClassFormat()}

            </div>
          </div>
        )}

      </div>
    </main>
  )
}
