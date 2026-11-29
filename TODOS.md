# [2026-11-29] Split Files > 150 Lines

## Backend Refactoring
- [x] **T1**: Split `src/maps.js` (311) → `src/maps/scroller.js`, `src/maps/extractor.js`, `src/maps/index.js`; `src/maps.js` thin re-export
- [x] **T2**: Split `src/extractor.js` (216) → `src/extractor/business.js`, `reviews.js`, `sleep.js`, `index.js`; `src/extractor.js` thin re-export
- [x] **T3**: Split `src/database.js` (198) → `src/database/schema.js`, `leads.js`, `queries.js`; `src/database.js` thin re-export
- [x] **T4**: Split `src/scraper.js` (176) → `src/scraper/ui.js`, `runner.js`; `src/scraper.js` slimmed (syntax-checked via `node -c`)

## Frontend Refactoring (Vanilla)
- [ ] **T5**: Split `frontend/index.html` (792 lines) using components or template strings (if no framework)
- [ ] **T6**: Split `frontend/assets/js/csv-handler.js` (274 lines)
- [ ] **T7**: Split `frontend/assets/js/app.js` (250 lines)

## Frontend Vue Refactoring
- [ ] **T8**: Split `frontend-vue/src/App.vue` (702 lines) into smaller components
- [ ] **T9**: Split `frontend-vue/src/main.js` (431 lines) into modules (state, utils, template)
- [ ] **T10**: Split `frontend-vue/src/router.js` (414 lines) into composables/modules

## Verification
- [ ] **V1**: Ensure `npm run scrape` still works
- [ ] **V2**: Ensure frontend loads and generates messages correctly
- [ ] **V3**: All files < 150 lines
