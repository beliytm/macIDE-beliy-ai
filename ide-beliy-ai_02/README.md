# IDE Beliy AI

Интеллектуальная IDE с AI поддержкой для macOS.

## 🤖 Правила для AI

**ВАЖНО:** Все AI ассистенты (GPT, Claude, Cursor) должны следовать правилам проекта.

### Файлы правил:

| Файл | Назначение |
|------|------------|
| `docs/00_GPT-RULES.md` | Главные правила кодирования |
| `docs/01_GPT-LOGGER.md` | Формат логов для GPT |
| `docs/02_GPT-MODULAR.md` | Модульная архитектура |

### Для Cursor IDE:

Правила автоматически применяются из `.cursor/rules/`:
- `00-core-coding-standards.mdc` - Базовые стандарты
- `01-gpt-logger.mdc` - Формат логирования
- `02-gpt-modular.mdc` - Модульная архитектура

### Инструкция для GPT:

```
Перед работой с проектом ОБЯЗАТЕЛЬНО прочитай:
1. docs/00_GPT-RULES.md - правила кодирования
2. docs/01_GPT-LOGGER.md - формат логов
3. docs/02_GPT-MODULAR.md - архитектура
```

## 🍎 Платформа

**Только macOS** (оптимизировано для Mac)

## 🚀 Быстрый старт

### Установка зависимостей

```bash
npm install
```

### Разработка

```bash
npm run tauri dev
```

### Сборка

```bash
npm run tauri build
```

Результат: `src-tauri/target/release/bundle/dmg/IDE Beliy AI.dmg`

## 📁 Структура проекта

```
ide-beliy-ai/
├── src/                  # Frontend (React + TypeScript)
│   ├── App.tsx          # Главный компонент
│   ├── main.tsx         # Точка входа React
│   └── index.css        # Стили
├── src-tauri/           # Backend (Rust)
│   ├── src/
│   │   └── main.rs      # Точка входа Rust
│   ├── Cargo.toml       # Зависимости Rust
│   ├── build.rs         # Build script
│   └── tauri.conf.json  # Конфигурация Tauri
├── index.html           # HTML шаблон
├── package.json         # Зависимости Node.js
├── vite.config.ts       # Конфигурация Vite
└── tsconfig.json        # Конфигурация TypeScript
```

## 🛠️ Требования

- macOS 11 или новее
- Node.js 18+
- Rust (latest stable)
- Xcode Command Line Tools

### Установка зависимостей macOS

```bash
xcode-select --install
```

## 📦 Технологии

- **Frontend**: React 18 + TypeScript 5 + Vite 5
- **Backend**: Rust + Tauri 1.5
- **Размер**: ~7-10 MB (DMG)
- **Платформа**: macOS only

## 📝 Следующие шаги

Готово для добавления:
- Tailwind CSS
- Zustand (state management)
- lucide-react (иконки)
- recharts (графики)
- tree-sitter (парсинг кода)
- llama.cpp (локальная AI)
- И другие модули из стека

---

**Версия**: 0.1.0  
**Платформа**: macOS  
**Дата**: 2026-02-01
