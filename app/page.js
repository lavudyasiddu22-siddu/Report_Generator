'use client'

import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, LayoutDashboard, Database, FileText, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#09090B',
      backgroundImage: 'radial-gradient(circle at 15% 50%, rgba(99, 102, 241, 0.08), transparent 25%), radial-gradient(circle at 85% 30%, rgba(192, 132, 252, 0.08), transparent 25%)',
      color: 'white',
      overflowX: 'hidden',
      position: 'relative',
      fontFamily: "'Inter', sans-serif"
    }}>
      
      {/* Navigation */}
      <nav style={{ 
        padding: '1.5rem 8%', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        position: 'relative',
        zIndex: 10,
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '32px', height: '32px',
            background: 'linear-gradient(135deg, #6366F1, #A855F7)',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center',
            fontWeight: 'bold', fontSize: '16px'
          }}>A</div>
          <span style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.5px' }}>AutoReport</span>
        </div>
        <button onClick={() => router.push('/dashboard')} className="nav-btn">
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        padding: '6rem 5% 4rem', 
        textAlign: 'center',
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div className="pill-badge">
          <Sparkles size={14} style={{ color: '#818CF8' }} /> 
          <span style={{ color: '#818CF8', fontWeight: 500, fontSize: '0.9rem' }}>
            Production Grade Analytics
          </span>
        </div>
        
        <h1 style={{ 
          fontSize: 'clamp(3rem, 7vw, 5.5rem)', 
          fontWeight: '800', 
          lineHeight: '1.1', 
          letterSpacing: '-1px',
          marginBottom: '1.5rem',
          maxWidth: '850px'
        }}>
          Automate your <br />
          <span className="text-gradient">Student Reporting.</span>
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: '#A1A1AA', 
          maxWidth: '650px', 
          margin: '0 auto 3rem',
          lineHeight: '1.6'
        }}>
          Transform raw academic data into stunning, intelligent PDF reports in seconds. The first truly subject-agnostic analytics engine for modern educators.
        </p>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <button onClick={() => router.push('/dashboard')} className="primary-btn">
            Get Started Free <ArrowRight size={18} />
          </button>
          <button className="secondary-btn" onClick={() => router.push('/dashboard')}>
            Watch Demo
          </button>
        </div>
      </section>

      {/* Clean 2x2 Features Section */}
      <section style={{ padding: '6rem 5%', maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>Everything you need.</h2>
          <p style={{ color: '#A1A1AA', fontSize: '1.15rem' }}>A complete suite of tools to automate and customize your reporting workflow.</p>
        </div>

        <div className="features-grid">
          
          <div className="feature-card">
            <div className="icon-wrapper"><Database size={24} color="#818CF8" /></div>
            <h3>Subject Agnostic Architecture</h3>
            <p>Upload any raw CSV data. Whether you teach advanced Astrophysics or introductory Art, our engine dynamically detects your specific curriculum and automatically adapts the reporting algorithms.</p>
          </div>

          <div className="feature-card">
            <div className="icon-wrapper"><FileText size={24} color="#34D399" /></div>
            <h3>High-Fidelity PDF Exports</h3>
            <p>Generate breathtaking, multi-page whitepaper reports with dynamic radar charts.</p>
          </div>

          <div className="feature-card">
            <div className="icon-wrapper"><Zap size={24} color="#F472B6" /></div>
            <h3>Real-Time Insights</h3>
            <p>Our rule-engine calculates cohort averages and alerts you to critical attendance drops instantly.</p>
          </div>

          <div className="feature-card">
            <div className="icon-wrapper"><LayoutDashboard size={24} color="#FCD34D" /></div>
            <h3>White-Labeled Dashboard</h3>
            <p>Customize the accent colors, school name, and academic term names so the final generated report aligns perfectly with your distinct institutional branding.</p>
          </div>

        </div>
      </section>

      {/* Footer CTA */}
      <section style={{ padding: '6rem 5% 8rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '4rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '2rem' }}>Ready to modernize your reporting?</h2>
        <button onClick={() => router.push('/dashboard')} className="primary-btn">
          Deploy AutoReport Now
        </button>
      </section>

      {/* Clean Global Styles */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0; padding: 0;
        }

        /* Typography */
        .text-gradient {
          background: linear-gradient(to right, #818CF8, #C084FC);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .pill-badge {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 6px 16px; border-radius: 50px;
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.2);
          margin-bottom: 2rem;
        }

        /* Clean Buttons */
        .primary-btn {
          background: #6366F1;
          color: white;
          border: none;
          padding: 0.85rem 2rem;
          border-radius: 8px;
          font-weight: 500;
          font-size: 1.05rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }
        .primary-btn:hover { 
          background: #4F46E5; 
          transform: translateY(-1px); 
          box-shadow: 0 6px 16px rgba(99, 102, 241, 0.4); 
        }

        .secondary-btn {
          background: transparent;
          color: #E2E8F0;
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 0.85rem 2rem;
          border-radius: 8px;
          font-weight: 500;
          font-size: 1.05rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .secondary-btn:hover { 
          background: rgba(255, 255, 255, 0.05); 
          border-color: rgba(255,255,255,0.4); 
        }

        .nav-btn {
          background: rgba(255,255,255,0.05); 
          border: 1px solid rgba(255,255,255,0.1);
          color: white; 
          padding: 0.5rem 1.25rem; 
          border-radius: 6px;
          font-weight: 500; 
          font-size: 0.95rem;
          cursor: pointer; 
          transition: all 0.2s ease;
        }
        .nav-btn:hover {
          background: rgba(255,255,255,0.1);
        }

        /* 2x2 Feature Grid */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
        }
        .feature-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          padding: 2.5rem;
          transition: all 0.2s ease;
          text-align: left;
        }
        .feature-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }
        .icon-wrapper {
          width: 52px; height: 52px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.05);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 1.5rem;
        }
        .feature-card h3 {
          font-size: 1.35rem; font-weight: 600; margin-bottom: 1rem; color: #F8FAFC;
        }
        .feature-card p {
          color: #A1A1AA; font-size: 1.05rem; line-height: 1.6;
        }

        @media (max-width: 768px) {
          .features-grid { grid-template-columns: 1fr; }
          section { padding: 4rem 5%; }
        }
      `}</style>
    </div>
  );
}
