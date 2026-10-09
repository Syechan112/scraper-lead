# Google Maps Lead Scraper

Scrape businesses from Google Maps without official websites for lead generation.

## Installation

```bash
npm install
npx playwright install chromium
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

## Usage

```bash
npm start
```

## Output

Files saved to `output/` directory:
- `leads_[keyword]_[date].csv`
- `leads_[keyword]_[date].xlsx`

## Data Fields

| Field | Description |
|-------|-------------|
| Name | Business name |
| Category | Business category |
| Address | Full address |
| Phone Raw | Original phone format |
| Phone WhatsApp | Normalized to international format (62xxx) |
| Website | Website URL (if any) |
| Rating | Star rating |
| Review Count | Number of reviews |
| Google Maps URL | Place URL |
| Status | Lead status |

## Filter Logic

Business qualifies as lead when:
1. Has phone number (valid format)
2. No official website OR only social media links (Instagram, Facebook, TikTok, etc.)
3. Phone can be normalized to WhatsApp format

## Social Media Detection

URLs treated as "no official website":
- instagram.com
- facebook.com
- tiktok.com
- linktr.ee
- gofood.link
- grab.onelink.me
- And more...

## Features

- Auto-scroll infinite results
- Random delays (2-5s) for anti-detection
- Error handling per item
- Progress logging
- Batch keyword processing
