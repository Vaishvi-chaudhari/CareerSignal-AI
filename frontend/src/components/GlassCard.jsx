import React from 'react';

export default function GlassCard({ children, className = '' }) {
  return (
    <div
      className={`glass-card ${className}`}
    >
      {children}
    </div>
  );
}

/*
  Add the following CSS (or include in index.css) for .glass-card:
  .glass-card {
    background: rgba(255, 255, 255, 0.07);
    border-radius: 1.5rem;
    padding: 2rem;
    border: 1px solid rgba(255,255,255,0.12);
    backdrop-filter: blur(12px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.12);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .glass-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 48px rgba(0,0,0,0.18);
  }
*/
