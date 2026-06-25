export interface Certificate {
  id: string;
  subject: string;      // maps to Name
  issuer: string;       // maps to Type
  status: 'Active' | 'Expired' | 'Revoked';
  expiration: string;   // maps to Last Updated / Expiry
  san_entries: string[];
}

export type SortField = 'subject' | 'issuer' | 'status' | 'expiration';
export type SortOrder = 'asc' | 'desc';