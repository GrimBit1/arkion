import React from 'react';

export default function SkeletonDetail() {
  return (
    <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #e1e4e8', minHeight: '300px' }} aria-hidden="true">
      <div style={{ height: '14px', width: '120px', background: '#e1e4e8', marginBottom: '12px', borderRadius: '4px' }} />
      <div style={{ height: '32px', width: '340px', background: '#e1e4e8', marginBottom: '32px', borderRadius: '4px' }} />
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '24px' }}>
        <div style={{ height: '40px', width: '180px', background: '#e1e4e8', borderRadius: '4px' }} />
        <div style={{ height: '40px', width: '120px', background: '#e1e4e8', borderRadius: '4px' }} />
      </div>
      <div style={{ height: '1px', background: '#e1e4e8', margin: '20px 0' }} />
      <div style={{ height: '20px', width: '200px', background: '#e1e4e8', borderRadius: '4px' }} />
    </div>
  );
}