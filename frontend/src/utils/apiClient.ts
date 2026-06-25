import fs from 'fs';
import path from 'path';
import https from 'https';

let mtlsAgent: https.Agent | undefined;

function getSecureAgent(): https.Agent {
  if (mtlsAgent) return mtlsAgent;

  // Build a reliable absolute path to the certs directory
  const certsDir = path.join(process.cwd(), 'certs');

  try {
    mtlsAgent = new https.Agent({
      key: fs.readFileSync(path.join(certsDir, 'client.key')),
      cert: fs.readFileSync(path.join(certsDir, 'client.crt')),
      ca: fs.readFileSync(path.join(certsDir, 'ca.crt')),
      rejectUnauthorized: true, // Retain strict verification loops
    });

    return mtlsAgent;
  } catch (error) {
    console.error("❌ Failed to initiate cryptographic identity credentials:", error);
    throw new Error("Mutual TLS certificate mapping error.");
  }
}

export async function fetchFromBackend<T>(endpoint: string): Promise<T> {
  const baseUrl = process.env.BACKEND_API_URL || 'https://127.0.0.1:8080';
  const url = `${baseUrl}${endpoint}`;

  // ========================================================================
  // SERVER-SIDE EXECUTION (SSR)
  // Bypasses Next.js broken `fetch` patch and uses native Node HTTPS
  // ========================================================================
  if (typeof window === 'undefined') {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url);
      
      const req = https.request({
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'GET',
        agent: getSecureAgent(), // Secure mTLS Identity
        headers: {
          'Content-Type': 'application/json',
        }
      }, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(data) as T);
            } catch (err) {
              reject(new Error("Failed to parse backend JSON response."));
            }
          } else {
            reject(new Error(`mTLS Network transaction failed with status: ${res.statusCode}`));
          }
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      // Execute the request
      req.end();
    });
  } 
  
  // ========================================================================
  // CLIENT-SIDE EXECUTION (Browser / SWR Polling)
  // Uses standard browser fetch API
  // ========================================================================
  else {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`Client network transaction failed with state: ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }
}