import React from 'react';

export default function FormContainer({ title, children }) {
  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '50px auto', 
      padding: '20px', 
      border: '1px solid #ddd', 
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {children}
      </div>
    </div>
  );
}