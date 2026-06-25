import { useMemo } from 'react';
import { Certificate, SortField, SortOrder } from '../types/certificate';

interface UseVirtualizedDataParams {
  data: Certificate[];
  searchTerm: string;
  statusFilter: string;
  sortField: SortField;
  sortOrder: SortOrder;
}

export function useVirtualizedData({
  data,
  searchTerm,
  statusFilter,
  sortField,
  sortOrder
}: UseVirtualizedDataParams) {
  return useMemo(() => {
    // 1. Run ultra-fast raw array filtering
    let processed = data;

    if (searchTerm || statusFilter) {
      const lowerSearch = searchTerm.toLowerCase();
      processed = data.filter((item) => {
        const matchesSearch = !searchTerm || 
          item.subject.toLowerCase().includes(lowerSearch) || 
          item.id.toLowerCase().includes(lowerSearch) ||
          item.issuer.toLowerCase().includes(lowerSearch);
          
        const matchesStatus = !statusFilter || item.status === statusFilter;
        
        return matchesSearch && matchesStatus;
      });
    }

    // 2. Sort execution loop
    return [...processed].sort((a, b) => {
      let valueA = a[sortField];
      let valueB = b[sortField];

      if (sortField === 'expiration') {
        valueA = new Date(valueA).getTime().toString();
        valueB = new Date(valueB).getTime().toString();
      }

      if (valueA < valueB) return sortOrder === 'asc' ? -1 : 1;
      if (valueA > valueB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, searchTerm, statusFilter, sortField, sortOrder]);
}