# Frontend-Vue Database Reader

## Overview

This frontend Vue.js application provides an interface to read and manage data from the `leads.db` SQLite database.

## Features

### Database Loading
- **Load from Database**: Button in header loads all leads from SQLite database
- **Table View**: Displays leads in a detailed table format with:
  - Company name and Google Maps links
  - Category, contact information
  - Website URLs
  - WhatsApp messaging capability
  - Status tracking

### Data Management
- **Sample Data**: Load sample CSV data for testing
- **Export**: Export current data to CSV format
- **Search**: Filter leads by name, business, or phone
- **Status**: Toggle and track sent status

## How to Use

### 1. Prerequisites

Ensure the database exists:
```bash
ls -la leads.db
```

### 2. Start the Backend Server

Run the backend API from the frontend-vue directory:
```bash
node backend.cjs
```

### 3. Run the Frontend

```bash
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

### 5. Database Operations

#### Loading Database Data:
1. Click the **"Muat dari Database"** button (database icon) in the header
2. The app will load all leads from the `leads.db` file
3. Switch to **Table View** to see the structured data

#### Table View Features:
- **Company Name**: Click to see details
- **Google Maps**: Open map location
- **Contact**: Phone number for WhatsApp
- **Website**: Direct link to business website
- **Status**: Track sent/pending status
- **Actions**: Copy message, send WhatsApp

## Database Schema

The `leads.db` SQLite database contains a `leads` table with the following columns:

- `id`: Primary key
- `name`: Company/business name
- `category`: Business category
- `address`: Full address
- `phone`: Phone number
- `phoneNormalized`: Normalized phone number
- `website`: Website URL
- `rating`: Rating (if available)
- `reviewCount`: Number of reviews
- `mapsUrl`: Google Maps URL
- `status`: Lead status (All Leads, Sent, etc.)
- `createdAt`: Creation timestamp

## API Endpoints

The backend provides the following endpoints:

- `GET /api/tables` - Get all table names
- `GET /api/leads` - Get all leads (limited to 1000)
- `GET /api/all-leads` - Get all leads (unlimited)
- `GET /api/schema/:tableName` - Get table schema
- `GET /api/data/:tableName` - Get table data
- `POST /api/clear` - Clear leads table
- `POST /api/export` - Export data to SQLite

## Migration Notes

This application is a migration from vanilla JavaScript to Vue.js 3, maintaining all existing functionality:

- Sample CSV data preserved
- All message templates maintained
- Export functionality unchanged
- Search and filtering preserved

## Troubleshooting

### Database Not Loading

1. **Backend not running**: Run `node backend.cjs`
2. **Database file missing**: Ensure `leads.db` exists in parent directory
3. **Permission issues**: Check file permissions

### Frontend not working

1. **Browser cache**: Clear browser cache and refresh
2. **Network issues**: Check if backend is accessible at localhost:3001
3. **Dependencies**: Ensure all npm packages are installed

## Development

### Adding New Tables

The application can be extended to support additional tables from the database. The backend API automatically detects all tables and provides endpoints for each.

### Custom Columns

If new columns are added to the leads table, the application will automatically display them in the table view.

## License

This project is part of the Outreach Studio suite for lead management and WhatsApp outreach automation.