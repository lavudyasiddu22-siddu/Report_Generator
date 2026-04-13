import Link from 'next/link'
import { LayoutDashboard, FileSpreadsheet, BarChart3, Settings, Lightbulb } from 'lucide-react'

export default function Sidebar({ collapsed, onDoubleClick }) {
  return (
    <aside 
      onDoubleClick={onDoubleClick}
      className={`glass-panel ${collapsed ? 'collapsed' : ''}`}
      style={{
        width: collapsed ? '80px' : '260px',
        height: 'calc(100vh - 40px)',
        position: 'fixed',
        left: '20px',
        top: '20px',
        display: 'flex',
        flexDirection: 'column',
        padding: collapsed ? '1.5rem 0.5rem' : '1.5rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--glass-border)',
        boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)',
        background: 'rgba(24, 24, 27, 0.4)',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 50,
        userSelect: 'none',
        cursor: 'pointer'
      }}
      title="Double-click anywhere to collapse/expand"
    >
      
      <div style={{ marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', padding: collapsed ? '0' : '0 0.5rem', justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <div style={{
          width: '36px', height: '36px',
          background: 'linear-gradient(135deg, #6366F1, #C084FC)',
          borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0,
          boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)', transition: 'all 0.3s'
        }}>
          A
        </div>
        <h2 className="sidebar-text" style={{ fontSize: '1.25rem', fontWeight: '600', letterSpacing: '-0.5px', margin: 0 }}>AutoReport</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        <Link href="/dashboard" className="sidebar-link">
          <LayoutDashboard size={20} style={{ flexShrink: 0 }} />
          <span className="sidebar-text">Dashboard</span>
        </Link>
        <Link href="/upload" className="sidebar-link">
          <FileSpreadsheet size={20} style={{ flexShrink: 0 }} />
          <span className="sidebar-text">Data Mgmt.</span>
        </Link>
        <Link href="/reports" className="sidebar-link">
          <BarChart3 size={20} style={{ flexShrink: 0 }} />
          <span className="sidebar-text">Reports</span>
        </Link>
        <Link href="/insights" className="sidebar-link">
          <Lightbulb size={20} style={{ flexShrink: 0 }} />
          <span className="sidebar-text">Insights</span>
        </Link>
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
        <Link href="/settings" className="sidebar-link">
          <Settings size={20} style={{ flexShrink: 0 }} />
          <span className="sidebar-text">Settings</span>
        </Link>
      </div>

    </aside>
  )
}
