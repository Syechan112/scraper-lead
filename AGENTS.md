# Project Context: scraper-v1

Google Maps Lead Scraper with Outreach Generator web frontend.

## Architecture

- **Backend / CLI:** Node.js, Playwright, SQLite3, Inquirer (`src/`)
  - `src/scraper.js` - scraper entry point
  - `src/maps.js` - Google Maps automation
  - `src/extractor.js` - business details extraction
  - `src/filter.js` - lead filtering (no official website)
  - `src/database.js` - SQLite persistence (`leads.db`)
  - `src/exporter.js` - CSV/Excel export
  - `src/normalizer.js` - phone number formatting
- **Frontend:** Vanilla JS (ES Modules), Tailwind CDN, FontAwesome CDN (`frontend/`)
  - `frontend/index.html` - Outreach Studio interface
  - `frontend/assets/css/style.css` - UI styles
  - `frontend/assets/js/app.js` - Application bootstrap
  - `frontend/assets/js/state.js` - Reactive state store
  - `frontend/assets/js/presets.js` - Templates and sample CSV
  - `frontend/assets/js/utils.js` - Escape, clipboard, toast notifications
  - `frontend/assets/js/csv-handler.js` - PapaParse integration and export
  - `frontend/assets/js/template-engine.js` - Dynamic tag replacement
  - `frontend/assets/js/ui-renderer.js` - DOM rendering (cards, chips, stats)
  - `frontend/assets/js/event-handlers.js` - Event bindings
  - `frontend/assets/js/ai-modal.js` - AI personalization modal

## Commands

- `npm start` / `npm run scrape`: Run Google Maps scraper CLI
- `npm run clean-db`: Maintenance on `leads.db`

---

## Automatic Skill Routing

Classify user request before acting. Load matching installed skill instructions before specialized workflows. Prefer smallest sufficient combination. Skip skills for trivial or read-only tasks.

### Intent Mapping

- **PROJECT UNDERSTANDING:** `project-intelligence`
  - Exploring architecture, data flow, scraper pipeline, frontend integration.
- **CHANGE IMPACT:** `change-impact-analyzer`
  - Modifying scraper schema, database schema, CSV format, shared state.
- **MULTI-STEP PLANNING:** `precision-task-planner`
  - Coordinated multi-file features, migrations, complex refactoring.
- **CODE IMPLEMENTATION:** `surgical-code-editor`
  - Targeted edits in backend or frontend modules.
- **BUG INVESTIGATION:** `root-cause-investigator`
  - Scraper failure, DOM selector changes, CSV parsing errors, modal bugs.
- **REGRESSION VERIFICATION:** `regression-guardian`
  - Verifying exports, message generation, selector integrity after changes.
- **FRONTEND AND VISUAL DESIGN:** `design-fidelity-engineer`
  - Outreach Studio UI enhancements, Tailwind layout, responsive behavior.
- **PERFORMANCE INVESTIGATION:** `performance-detective`
  - Scraper throttling, large CSV rendering lag, memory leaks.
- **API, DATA, AND INTERFACE CONTRACTS:** `contract-integrity`
  - SQLite schema (`leads.db`), CSV exports, lead data structure.
- **FINAL DELIVERY REVIEW:** `delivery-gatekeeper`
  - Final verification before PR or project handoff.
