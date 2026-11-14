# Google Maps Lead Scraper

Google Maps Lead Scraper with Outreach Generator web frontend.

## Overview

A web-based outreach message generator that allows you to upload CSV files of leads and automatically generate personalized WhatsApp messages for each prospect.

## Features

- **CSV Upload**: Upload lead data with contact information and generate personalized messages
- **Template Management**: Use preset message templates or create custom ones
- **Variable Insertion**: Automatically detect and insert lead data into messages using tags like `[Nama]`, `[Nama Bisnis]`
- **Message Generation**: Generate WhatsApp message URLs for each lead
- **Status Tracking**: Track which messages have been sent via WhatsApp
- **Bulk Operations**: Copy all messages to clipboard, export results as CSV
- **AI Enhancement**: AI-powered template personalization with style adjustments

## Architecture

### Backend / CLI (src/)
- `src/scraper.js` - scraper entry point
- `src/maps.js` - Google Maps automation
- `src/extractor.js` - business details extraction
- `src/filter.js` - lead filtering (no official website)
- `src/database.js` - SQLite persistence (`leads.db`)
- `src/exporter.js` - CSV/Excel export
- `src/normalizer.js` - phone number formatting

### Enhanced Frontend (/frontend-vue/)
- **NEW**: `frontend-vue/index.html` - Outreach Studio interface (Vue.js + Tailwind)
- **NEW**: `frontend-vue/src/` - Vue application source code
- **NEW**: `frontend-vue/vite.config.js` - Build configuration
- **NEW**: `frontend-vue/package.json` - Dependencies and scripts

## Commands

- `npm start` / `npm run scrape`: Run Google Maps scraper CLI
- `npm run clean-db`: Maintenance on `leads.db`
- **Frontend**: `cd frontend-vue && npm run dev`

## Enhanced Features

This version includes enhanced lead filtering capabilities:

### Two Filtering Modes:
1. **Default Mode (IG-only)**: Extract only leads with Instagram AND no official website
2. **All Mode**: Extract all leads regardless of Instagram or website presence

### Date-Based Storage:
- CSV files automatically organized in `output/YYYY-MM-DD/` folders
- Named: `leads_[keyword]_[mode]_[date].csv`
- Format: `leads_coffee_shop_jakarta_selatn_ig_only_2026-11-13.csv`

### Usage:
```bash
# During scraping, you'll be prompted:
Kategori/Bisnis: Coffee Shop
Lokasi: Jakarta Selatan
Jumlah data maksimal (5-50, default: 20): Darüşfehler
Mode filtering (1: IG + tanpa website [default], 2: semua lead): 2
Export ke CSV? (y/n, default: y): y
Export ke Excel (.xlsx)? (y/n, default: y): y
```

The system will now save:
- `output/2026-11-13/leads_coffee_shop_jakarta_selatn_all_2026-11-13.csv`
- `output/2026-11-13/leads_coffee_shop_jakarta_selatn_all_2026-11-13.xlsx`

For mode 1 (default), files will be named with `_ig_only` suffix.

## Installation

```bash
# Backend
npm install
npx playwright install chromium

# Frontend (optional - for local development)
cd frontend-vue
npm install
npm run dev
```

## Configuration

Edit `config/keywords.json`:
```json
[
  {
    "keyword": "Coffee Shop Jakarta Selatan",
    "location": "Jakarta Selatan, Indonesia"
  },
  {
    "keyword": "Klinik Gigi Bandung",
    "location": "Bandung, Indonesia"
  }
]
```

## Sample Data

```json
[
  {
    "keyword": "Coffee Shop Jakarta Selatan",
    "location": "Jakarta Selatan, Indonesia"
  },
  {
    "keyword": "Klinik Gigi Bandung",
    "location": "Bandung, Indonesia"
  }
]
```

## Frontend Enhancement Note

**Important**: This project has been enhanced with a completely redesigned frontend using **Vue.js + Tailwind CSS** with a full visual redesign following `ui-ux-design-pro` direction:

### Frontend Architecture Changes:
- **Before**: Monolithic HTML + vanilla JavaScript
- **After**: Component-based Vue.js application with Tailwind CSS

### Design Improvements:
- **Glassmorphism**: Dark theme with glass-panel effects
- **Responsive Design**: Mobile-first with bottom sheets
- **Tactile Interactions**: Spring physics and hover effects
- **3D Elements**: Card tilt and parallax effects
- **Custom Controls**: No native HTML controls, custom-built components
- **Performance**: Hardware-accelerated animations

### New Frontend Location:
All frontend code has been moved to **`frontend-vue/`** directory, providing:
- Clean separation from backend code
- Modern Vue.js architecture
- Enhanced user experience with glassmorphism UI
- Responsive design for mobile and desktop
- Component-based structure for maintainability

### How to Run Frontend:
```bash
cd frontend-vue
npm run dev
```

### Key Features Preserved:
- ✅ CSV upload and parsing
- ✅ Template presets and variable insertion
- ✅ Lead generation and WhatsApp integration
- ✅ Status tracking and search/filter
- ✅ Export and statistics
- ✅ AI personalization modal

This represents a complete frontend overhaul that maintains all existing user workflows while providing a significantly improved visual design and technical architecture.