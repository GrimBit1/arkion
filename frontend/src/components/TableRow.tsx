'use client';

import React from 'react';
import { Certificate } from '../types/certificate';

interface TableRowProps {
  item: Certificate;
  style: React.CSSProperties;
  onRowClick: (id: string) => void;
}

const TableRow = React.memo(function TableRow({ item, style, onRowClick }: TableRowProps) {
  const getStatusStyle = (status: Certificate['status']) => {
    switch (status) {
      case 'Active': return { background: '#def7ec', color: '#03543f' };
      case 'Expired': return { background: '#fde8e8', color: '#9b1c1c' };
      case 'Revoked': return { background: '#f3f4f6', color: '#374151' };
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick(item.id);
    }
  };

  return (
    <tr
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        borderBottom: '1px solid #e5e7eb',
        cursor: 'pointer',
        background: '#fff',
        transition: 'background 0.15s ease'
      }}
      onClick={() => onRowClick(item.id)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="link"
      aria-label={`Certificate profile for ${item.subject}. Status: ${item.status}. Click to review deep configuration specs.`}
    >
      <td style={{ width: '15%', padding: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'monospace', fontSize: '0.85rem' }}>
        {item.id}
      </td>
      <td style={{ width: '40%', padding: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: '500' }}>
        {item.subject}
      </td>
      <td style={{ width: '35%', padding: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.issuer}
      </td>
      {/* <td style={{ width: '13%', padding: '0.5rem' }}>
        <span style={{
          padding: '0.25rem 0.5rem',
          borderRadius: '9999px',
          fontSize: '0.75rem',
          fontWeight: '600',
          ...getStatusStyle(item.status)
        }}>
          {item.status}
        </span>
      </td> */}
      <td style={{ width: '15%', padding: '0.5rem', fontSize: '0.85rem', color: '#4b5563' }}>
        {new Date(item.expiration).toLocaleDateString()}
      </td>
    </tr>
  );
});

export default TableRow;