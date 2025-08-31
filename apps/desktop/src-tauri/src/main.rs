// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct VaultInfo {
    id: String,
    name: String,
    version: String,
    created_at: String,
}

#[tauri::command]
async fn get_vault_info() -> Result<VaultInfo, String> {
    Ok(VaultInfo {
        id: "demo-vault-123".to_string(),
        name: "My Vault".to_string(),
        version: "0.1.0".to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
    })
}

#[tauri::command]
async fn create_vault(name: String, passphrase: String) -> Result<VaultInfo, String> {
    // TODO: Implement actual vault creation with crypto
    if passphrase.len() < 12 {
        return Err("Passphrase must be at least 12 characters long".to_string());
    }
    
    Ok(VaultInfo {
        id: uuid::Uuid::new_v4().to_string(),
        name,
        version: "0.1.0".to_string(),
        created_at: chrono::Utc::now().to_rfc3339(),
    })
}

#[tauri::command]
async fn validate_passphrase(passphrase: String) -> Result<bool, String> {
    // TODO: Implement actual passphrase validation
    Ok(passphrase.len() >= 12)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_vault_info,
            create_vault,
            validate_passphrase
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
