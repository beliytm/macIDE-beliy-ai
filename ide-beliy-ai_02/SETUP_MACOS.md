# 🚀 Быстрый старт

## Установка зависимостей

### 1. Установите Rust (если еще не установлен)

------------------------------------
# Остановите приложение (Ctrl+C)
cd ~/Downloads/tauri-minimal-app

# Очистите всё
rm -rf node_modules
rm -rf src-tauri/target
rm -f package-lock.json

# Переустановите зависимости
npm install

# Запустите заново
npm run tauri dev

------------------------------------


# Остановить (Ctrl+C)
rm -rf node_modules
rm -rf src-tauri/target
rm -f package-lock.json

------------------------------------
**macOS / Linux:**
# 1. Установить Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
# 2. Активировать (после завершения установки из шага 1)
source $HOME/.cargo/env
# 3. Проверить
rustc --version
# 4. Установить Node.js (если еще нет)
brew install node
# 5. Перейти в папку проекта
cd /путь/к/tauri-minimal-app
# 6. Установить зависимости
npm install
# 7. Запустить приложение
npm run tauri dev
------------------------------------


**Версия**: 1.0  
**Дата**: 2026-01-29
