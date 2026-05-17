import React from 'react';

export default function Button({ children, ...props }) {
  return (
    <button
      {...props}
      style={{
        padding: '10px',
        backgroundColor: props.disabled ? '#ccc' : '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: props.disabled ? 'not-allowed' : 'pointer',
        fontWeight: 'bold',
        ...props.style
      }}
    >
      {children}
    </button>
  );
}