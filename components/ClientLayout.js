'use client'

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';

export default function ClientLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // Hide sidebar on the landing page (/)
  const isLandingPage = pathname === '/';

  const handleDoubleClick = () => {
    setCollapsed(prev => !prev);
  };

  if (isLandingPage) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
        {children}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar collapsed={collapsed} onDoubleClick={handleDoubleClick} />
      
      <div style={{ 
        flex: 1, 
        paddingTop: '20px', 
        paddingBottom: '20px',
        paddingLeft: collapsed ? '120px' : '300px',
        paddingRight: '20px',
        transition: 'padding-left 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {children}
      </div>
    </div>
  );
}
