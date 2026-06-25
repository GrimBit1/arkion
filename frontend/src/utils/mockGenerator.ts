import { Certificate } from '../types/certificate';

// Pre-generated matrix for lightning-fast lookups without overhead
const ISSUERS = ['DigiCert Global CA', 'Let\'s Encrypt Authority X3', 'Sectigo Extended Validation', 'GlobalSign Atlas CA'];
const SUBJECTS = ['arkion.identity.io', 'api.arkion.io', 'internal.arkion.io', 'auth.arkion.dev', 'vault.arkion.net'];
const STATUSES: Certificate['status'][] = ['Active', 'Expired', 'Revoked'];

export function generateMockCertificates(count: number): Certificate[] {
  const data: Certificate[] = [];
  const baseDate = new Date('2026-01-01T00:00:00Z').getTime();
  
  for (let i = 0; i < count; i++) {
    // Deterministic but highly variable field generation
    const id = `cert-${100000 + i}`;
    const subjectIndex = (i * 3) % SUBJECTS.length;
    const issuerIndex = (i * 7) % ISSUERS.length;
    const statusIndex = (i * 11) % STATUSES.length;
    
    const subject = `${i}-${SUBJECTS[subjectIndex]}`;
    const expirationDate = new Date(baseDate + (i * 60000 * 15)); // increment chronologically

    data.push({
      id,
      subject,
      issuer: ISSUERS[issuerIndex],
      status: STATUSES[statusIndex],
      expiration: expirationDate.toISOString(),
      san_entries: [`api-${i}.arkion.io`, `internal-${i}.arkion.io`]
    });
  }
  return data;
}