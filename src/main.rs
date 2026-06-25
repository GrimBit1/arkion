use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::postgres::PgPool;
use std::fs::File;
use std::io::BufReader;
use std::net::SocketAddr;
use std::sync::Arc;
use uuid::Uuid;

// Modern TLS 0.23 / PKI Types
use axum_server::tls_rustls::RustlsConfig;
use rustls::server::WebPkiClientVerifier;
use rustls::RootCertStore;
use rustls_pki_types::{CertificateDer, PrivateKeyDer};

use tower_http::trace::TraceLayer;

#[derive(Clone)]
struct AppState {
    pool: PgPool,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct Certificate {
    #[serde(skip_deserializing)]
    id: Option<Uuid>,
    subject: String,
    issuer: String,
    expiration: DateTime<Utc>,
    san_entries: Vec<String>,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    // ADD THIS LINE: Initialize the Ring cryptography backend
    rustls::crypto::ring::default_provider()
        .install_default()
        .expect("Failed to install rustls crypto provider");

    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://postgres:password@localhost:5432/postgres".to_string());

    let pool = PgPool::connect(&database_url)
        .await
        .expect("Failed to connect to Postgres pool");

    let app_state = AppState { pool };

    let app = Router::new()
        .route(
            "/certificates",
            post(create_certificate).get(get_certificates),
        )
        .route("/certificates/:id", get(get_certificate))
        // TraceLayer intercepts every request, logging its URI, method, and status
        .layer(TraceLayer::new_for_http())
        .with_state(app_state);

    // 1. Load the Local CA to verify Next.js client requests
    let ca_file = File::open("./certs/ca.crt").expect("Missing CA cert");
    let mut ca_reader = BufReader::new(ca_file);
    let mut root_store = RootCertStore::empty();

    // rustls-pemfile 2.x: Iterate over results
    for cert_result in rustls_pemfile::certs(&mut ca_reader) {
        let cert = cert_result.expect("Failed to parse CA cert");
        root_store
            .add(cert)
            .expect("Failed to add CA cert to store");
    }

    let client_verifier = WebPkiClientVerifier::builder(Arc::new(root_store))
        .build()
        .expect("Failed to build client verifier");

    // 2. Configure the TLS Server Engine
    // Note: `with_safe_defaults()` no longer exists in 0.23, you start fresh
    let tls_config = rustls::ServerConfig::builder()
        .with_client_cert_verifier(client_verifier) // Enforces mTLS
        .with_single_cert(
            load_certs("./certs/server.crt"),
            load_private_key("./certs/server.key"),
        )
        .expect("Failed to configure TLS");

    let axum_tls_config = RustlsConfig::from_config(Arc::new(tls_config));

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    println!("🔒 Arkion Cert Service (mTLS) running on https://{}", addr);

    axum_server::bind_rustls(addr, axum_tls_config)
        .serve(app.into_make_service())
        .await
        .unwrap();
}

// Helper: Load public certificates (rustls 0.23 + rustls-pemfile 2.x)
fn load_certs(filename: &str) -> Vec<CertificateDer<'static>> {
    let certfile = File::open(filename).expect("cannot open certificate file");
    let mut reader = BufReader::new(certfile);
    rustls_pemfile::certs(&mut reader)
        .map(|result| result.expect("Failed to parse cert"))
        .collect()
}

// Helper: Load private key (rustls 0.23 + rustls-pemfile 2.x)
fn load_private_key(filename: &str) -> PrivateKeyDer<'static> {
    let keyfile = File::open(filename).expect("cannot open private key file");
    let mut reader = BufReader::new(keyfile);
    rustls_pemfile::private_key(&mut reader)
        .expect("Failed to read private key file")
        .expect("No private key found in file")
}

async fn create_certificate(
    State(state): State<AppState>,
    Json(payload): Json<Certificate>,
) -> Result<(StatusCode, Json<Certificate>), StatusCode> {
    if payload.subject.is_empty() || payload.issuer.is_empty() {
        return Err(StatusCode::BAD_REQUEST);
    }

    let row = sqlx::query_as!(
        Certificate,
        r#"
        INSERT INTO certificates (subject, issuer, expiration, san_entries)
        VALUES ($1, $2, $3, $4)
        RETURNING id as "id?", subject, issuer, expiration, san_entries
        "#,
        payload.subject,
        payload.issuer,
        payload.expiration,
        &payload.san_entries
    )
    .fetch_one(&state.pool)
    .await
    .map_err(|e| {
        eprintln!("Database error: {:?}", e);
        StatusCode::INTERNAL_SERVER_ERROR
    })?;

    Ok((StatusCode::CREATED, Json(row)))
}

async fn get_certificates(
    State(state): State<AppState>,
) -> Result<Json<Vec<Certificate>>, StatusCode> {
    let certificates = sqlx::query_as!(
        Certificate,
        r#"
        SELECT id as "id?", subject, issuer, expiration, san_entries
        FROM certificates
        "#
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Json(certificates))
}

async fn get_certificate(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<Json<Certificate>, StatusCode> {
    let certificate = sqlx::query_as!(
        Certificate,
        r#"
        SELECT id as "id?", subject, issuer, expiration, san_entries
        FROM certificates
        WHERE id = $1
        "#,
        id
    )
    .fetch_optional(&state.pool)
    .await
    .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    match certificate {
        Some(cert) => Ok(Json(cert)),
        None => Err(StatusCode::NOT_FOUND),
    }
}
