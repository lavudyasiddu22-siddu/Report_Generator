const fs = require('fs');
let content = fs.readFileSync('app/reports/page.js', 'utf8');

// The specific components rendering to PDF
let startIndiv = content.indexOf('const renderIndividualFormat = () => {');
let startClass = content.indexOf('const renderClassFormat = () => {');
let endClass = content.indexOf('return (', startClass);

let prefix = content.slice(0, startIndiv);
let reportLogic = content.slice(startIndiv, endClass);
let suffix = content.slice(endClass);

// Swap dark theme colors for light theme equivalents inside the report functions
reportLogic = reportLogic
  .replace(/rgba\(255,255,255,0\.02\)/g, '#F9FAFB')
  .replace(/rgba\(255,255,255,0\.05\)/g, '#F3F4F6')
  .replace(/rgba\(255,255,255,0\.1\)/g, '#E5E7EB')
  .replace(/color: '#F8FAFC'/g, "color: '#111827'")
  .replace(/color: '#A1A1AA'/g, "color: '#6B7280'")
  .replace(/color: '#E2E8F0'/g, "color: '#374151'")
  .replace(/color: 'var\(--color-text-muted\)'/g, "color: '#9CA3AF'")
  .replace(/color: 'var\(--color-text-secondary\)'/g, "color: '#4B5563'")
  .replace(/border: '1px solid var\(--color-border\)'/g, "border: '1px solid #E5E7EB'")
  .replace(/borderBottom: '1px solid var\(--color-border\)'/g, "borderBottom: '1px solid #E5E7EB'")
  // Fix Chart instances
  .replace(/grid: \{ color: 'rgba\(255,255,255,0\.1\)' \}/g, "grid: { color: '#E5E7EB' }")
  .replace(/grid: \{ display: false \}/g, "grid: { display: false }")
  // Fix tooltips inside charts
  .replace(/tooltip: \{ backgroundColor: '#18181B', titleColor: '#F8FAFC', bodyColor: '#F8FAFC' \}/g, "tooltip: { backgroundColor: '#FFFFFF', titleColor: '#111827', bodyColor: '#6B7280', borderColor: '#E5E7EB', borderWidth: 1 }");

// Combine and write
fs.writeFileSync('app/reports/page.js', prefix + reportLogic + suffix);
console.log('Update complete');
