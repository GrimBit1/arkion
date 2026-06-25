'use server';

import https from 'https';
import fs from 'fs';
import path from 'path';
import tls from 'tls';
import { revalidatePath } from 'next/cache';

let mtlsAgent: https.Agent | undefined;

function getSecureAgent(): https.Agent {
  if (mtlsAgent) return mtlsAgent;
  const certsDir = path.join(process.cwd(), 'certs');
  mtlsAgent = new https.Agent({
    key: fs.readFileSync(path.join(certsDir, 'client.key')),
    cert: fs.readFileSync(path.join(certsDir, 'client.crt')),
    ca: fs.readFileSync(path.join(certsDir, 'ca.crt')),
    rejectUnauthorized: true,
  });
  return mtlsAgent;
}

export async function createCertificateAction(payload: {
  subject: string;
  issuer: string;
  expiration: string;
  san_entries: string[];
}) {
  const baseUrl = process.env.BACKEND_API_URL || 'https://127.0.0.1:8080';
  const url = new URL('/certificates', baseUrl);
  const postData = JSON.stringify(payload);

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        agent: getSecureAgent(),
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
        checkServerIdentity: (hostname, cert) => {
          if (cert.subject.CN === 'localhost' && (hostname === 'server' || hostname === '127.0.0.1')) {
            return undefined;
          }
          return tls.checkServerIdentity(hostname, cert);
        },
      },
      (res) => {
        let responseBody = '';
        res.on('data', (chunk) => (responseBody += chunk));
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(responseBody));
          } else {
            reject(new Error(`Failed to create certificate. Status: ${res.statusCode}`));
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    req.write(postData); // Send the JSON payload
    req.end();
  });
}