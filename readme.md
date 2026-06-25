#  Arkion Certificates Dashboard (mTLS + Next.js + Rust)

A high-performance, full-stack inventory dashboard for managing cryptographic certificates. This project demonstrates a highly secure zero-trust architecture using **Mutual TLS (mTLS)** between a Next.js App Router frontend and a Rust (Axum) backend.

##  System Architecture

* **Frontend:** Next.js 15 (App Router), React, TypeScript, SWR (Client Polling)
* **Backend:** Rust, Axum, SQLx (PostgreSQL), `rustls` (Cryptography via `ring`)
* **Security:** Strict Mutual TLS (mTLS). The backend rejects any request lacking a valid client certificate.
* **Infrastructure:** Docker & Docker Compose

---

##  Prerequisites

Before you begin, ensure you have the following installed:
* **Node.js** (v18.18 or newer)
* **Rust** (v1.75 or newer) & Cargo
* **Docker & Docker Compose**
* **OpenSSL** (Available via Git Bash on Windows)
* **sqlx-cli** (`cargo install sqlx-cli --no-default-features --features native-tls,postgres`)

---

##  Setup Guide

### Step 1: Generate mTLS Certificates
We use a local self-signed Certificate Authority (CA) to facilitate the mTLS handshake. 

Run the following script in the root of your project. *(Note: This script is heavily optimized for Windows/Git Bash users to avoid path-conversion and `/proc` file descriptor crashes).*

```bash
# 1. Create the certs folder
mkdir -p certs && cd certs

# 2. Generate the local Certificate Authority (CA)
openssl req -x509 -sha256 -days 365 -newkey rsa:4096 \
  -keyout ca.key -out ca.crt -nodes -subj "//CN=ArkionLocalCA"

# 3. Generate Server Key & CSR
openssl req -new -newkey rsa:2048 -nodes \
  -keyout server.key -out server.csr -subj "//CN=localhost"

# 4. Create SAN extension file (Enables Docker hostname & Localhost routing)
echo "subjectAltName = DNS:localhost, DNS:server, IP:127.0.0.1" > san.ext

# 5. Sign Server Certificate
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key \
  -CAcreateserial -out server.crt -days 365 -sha256 \
  -extfile san.ext

# 6. Generate Client Key & CSR (For Next.js identity)
openssl req -new -newkey rsa:2048 -nodes \
  -keyout client.key -out client.csr -subj "//CN=arkion-nextjs-client"

# 7. Sign Client Certificate
openssl x509 -req -in client.csr -CA ca.crt -CAkey ca.key \
  -CAcreateserial -out client.crt -days 365 -sha256

# 8. Clean up and exit
rm san.ext