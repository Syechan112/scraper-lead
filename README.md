# Outreach Generator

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

### Frontend (/frontend/)
- `frontend/index.html` - Outreach Studio interface
- `frontend/assets/js/state.js` - Reactive state store
- `frontend/assets/js/ui.js` - DOM rendering (cards, chips, stats)
- `frontend/assets/js/utils.js` - Escape, clipboard, toast notifications
- `frontend/assets/js/template-engine.js` - Dynamic tag replacement
- `frontend/assets/js/event-handlers.js` - Event bindings
- `frontend/assets/js/ai-modal.js` - AI personalization modal

## Commands

- `npm start` / `npm run scrape` - Run Google Maps scraper CLI
- `npm run clean-db` - Maintenance on `leads.db`

## Usage

1. **Upload CSV**: Click or drag your CSV file with lead data (headers: Nama, Nama Bisnis, No WhatsApp, etc.)
2. **Use Templates**: Select from preset templates or write custom ones with variable tags
3. **Generate Messages**: Automatically generate WhatsApp messages for all leads
4. **Track Progress**: Monitor sent vs. pending messages
5. **Export Results**: Download generated messages as CSV or copy to clipboard

## Project Structure

This project was refactored from a monolithic index.html into modular components for better maintainability:

**Previously**: Single 51.3KB HTML file with all logic embedded
**Now**: Separated into focused modules:
- **State Management**: Centralized application state
- **UI Rendering**: DOM manipulation and card generation
- **Template Engine**: Preset selection and template handling
- **Event Handlers**: User interaction management
- **Utils**: Common utility functions
- **AI Modal**: AI-powered template personalization

## Modular Benefits

- **Maintainability**: Each module has a single responsibility
- **Testability**: Functions can be tested in isolation
- **Reusability**: Components can be reused across different contexts
- **Performance**: Better code organization reduces bundle size
- **Development Experience**: Easier to debug, modify, and extend

## Development

The frontend is designed to be self-contained and work offline from `file://` protocol, with no external CDN dependencies for core functionality (Tailwind CSS CDN is optional for styling).

For detailed development workflow and task management, see `TODOS.md`.