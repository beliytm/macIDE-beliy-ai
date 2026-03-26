#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::Command;
use std::env;
use std::sync::Mutex;
use tauri::State;

struct AppState {
    current_dir: Mutex<String>,
}

#[tauri::command]
fn execute_command(command: String, state: State<AppState>) -> Result<String, String> {
    let mut current_dir = state.current_dir.lock().unwrap();
    
    let trimmed = command.trim();
    
    // Handle cd command
    if trimmed.starts_with("cd ") {
        let path = trimmed[3..].trim();
        let new_path = if path.starts_with('/') {
            path.to_string()
        } else if path == "~" {
            env::var("HOME").unwrap_or_else(|_| "/".to_string())
        } else if path.starts_with("~/") {
            let home = env::var("HOME").unwrap_or_else(|_| "/".to_string());
            format!("{}/{}", home, &path[2..])
        } else {
            format!("{}/{}", *current_dir, path)
        };
        
        if std::path::Path::new(&new_path).exists() {
            *current_dir = new_path;
            return Ok(String::new());
        } else {
            return Err(format!("cd: no such file or directory: {}", path));
        }
    }
    
    // Handle pwd
    if trimmed == "pwd" {
        return Ok(format!("{}\n", *current_dir));
    }
    
    // Handle clear
    if trimmed == "clear" {
        return Ok("__CLEAR__".to_string());
    }
    
    // Execute other commands
    let output = Command::new("sh")
        .arg("-c")
        .arg(&command)
        .current_dir(&*current_dir)
        .output();
    
    match output {
        Ok(output) => {
            let stdout = String::from_utf8_lossy(&output.stdout);
            let stderr = String::from_utf8_lossy(&output.stderr);
            
            if !stderr.is_empty() && stdout.is_empty() {
                Err(stderr.to_string())
            } else {
                Ok(format!("{}{}", stdout, stderr))
            }
        }
        Err(e) => Err(format!("Failed to execute command: {}", e)),
    }
}

#[tauri::command]
fn get_current_dir(state: State<AppState>) -> String {
    state.current_dir.lock().unwrap().clone()
}

fn main() {
    let home = env::var("HOME").unwrap_or_else(|_| "/".to_string());
    
    tauri::Builder::default()
        .manage(AppState {
            current_dir: Mutex::new(home),
        })
        .invoke_handler(tauri::generate_handler![execute_command, get_current_dir])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
