# 🔧 Настройки для macOS Only

## Что изменено для работы только на macOS

### 1. tauri.conf.json

```json
{
  "package": {
    "productName": "IDE Beliy AI",
    "version": "0.1.0"
  },
  "tauri": {
    "bundle": {
      "identifier": "com.beliy.ide",
      "targets": ["dmg", "app"]  // ← ТОЛЬКО macOS
    }
  }
}
```

**Форматы сборки:**
- `dmg` - образ диска (стандарт для macOS)
- `app` - приложение

**Убрано:**
- `msi` (Windows)
- `deb` (Linux)
- `appimage` (Linux)

### 2. Что можно добавить в будущем для macOS

#### Metal GPU ускорение (для AI)

В `Cargo.toml`:
```toml
[dependencies]
llama-cpp-rs = { version = "0.4", features = ["metal"] }
```

#### Нативные macOS функции

```toml
tauri = { 
  version = "1.5", 
  features = [
    "shell-open",
    "notification",      # Уведомления macOS
    "global-shortcut",   # Глобальные горячие клавиши
    "macos-private-api"  # Приватные API macOS
  ] 
}
```

#### Полноэкранный режим

В `tauri.conf.json`:
```json
"windows": [{
  "fullscreen": true,
  "titleBarStyle": "Overlay"  // Прозрачный title bar
}]
```

### 3. Минимальная версия macOS

По умолчанию: **macOS 10.13+**

Для изменения, в `src-tauri/Cargo.toml`:
```toml
[package.metadata.bundle]
osx_minimum_system_version = "11.0"  # Big Sur
```

### 4. Подписание приложения (для распространения)

Для публикации в App Store или распространения вне App Store:

```bash
# Получите Developer ID от Apple
# https://developer.apple.com/

# В tauri.conf.json добавьте:
```

```json
"bundle": {
  "macOS": {
    "signingIdentity": "Developer ID Application: Your Name (TEAM_ID)",
    "providerShortName": "TEAM_ID",
    "entitlements": "path/to/entitlements.plist"
  }
}
```

### 5. Иконка macOS (.icns)

Создайте набор иконок:
```
icon.iconset/
  icon_16x16.png
  icon_16x16@2x.png
  icon_32x32.png
  icon_32x32@2x.png
  icon_128x128.png
  icon_128x128@2x.png
  icon_256x256.png
  icon_256x256@2x.png
  icon_512x512.png
  icon_512x512@2x.png
```

Создайте .icns:
```bash
iconutil -c icns icon.iconset
```

### 6. Оптимизации для Apple Silicon (M1/M2/M3)

В `Cargo.toml`:
```toml
[profile.release]
opt-level = 3
lto = true
codegen-units = 1
strip = true

[target.aarch64-apple-darwin]
rustflags = ["-C", "target-cpu=native"]
```

Сборка для Apple Silicon:
```bash
rustup target add aarch64-apple-darwin
npm run tauri build -- --target aarch64-apple-darwin
```

### 7. Universal Binary (Intel + Apple Silicon)

```bash
rustup target add x86_64-apple-darwin
rustup target add aarch64-apple-darwin

npm run tauri build -- --target universal-apple-darwin
```

Результат: один DMG работает на Intel и Apple Silicon!

---

## Текущая конфигурация

✅ **Название**: IDE Beliy AI  
✅ **Identifier**: com.beliy.ide  
✅ **Targets**: dmg, app (только macOS)  
✅ **Размер окна**: 800x600 (изменяемый)  
✅ **Минимальная версия**: macOS 10.13+  

## Следующие шаги

1. Разработать функционал IDE
2. Добавить иконки (.icns)
3. Настроить подписание (для распространения)
4. Оптимизировать под Apple Silicon
5. Создать Universal Binary

---

**Версия**: 0.1.0  
**Дата**: 2026-02-01
