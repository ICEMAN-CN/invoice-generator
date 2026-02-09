# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React-based invoice generator tailored for Hong Kong companies billing Mainland China clients. It features bilingual support (English/Chinese), cross-border currency handling (RMB/HKD/USD), and PDF export. The app uses Vite for development and is designed for AI Studio deployment.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (runs on port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

**Environment Setup:** Create a `.env.local` file and set `GEMINI_API_KEY` if needed (though the current implementation doesn't use it - it's a leftover from the AI Studio template).

## Architecture

### Core Components

- **App.tsx**: Main application component that manages state, PDF generation, and print functionality. Uses a split layout with form editor (left) and live preview (right).
- **InvoiceForm.tsx**: Accordion-style form with 5 collapsible sections:
  - Invoice Details (number, date, contract ref, payment terms, currency)
  - Seller Info (HK company details in both English and Chinese)
  - Bill To (Mainland client info in both languages)
  - Line Items (dynamic add/remove with multiline descriptions)
  - Payment Instructions (banking details and signature)
- **InvoicePreview.tsx**: Renders the A4-sized invoice preview. Key aspects:
  - Uses A4 dimensions (210mm × 297mm) with proper print styling
  - Professional table layout with currency formatting
  - Bilingual text support (English/Chinese)
  - Print-optimized via `@media print` CSS in App.tsx
- **pdfService.ts**: PDF generation using `html2canvas` and `jspdf` libraries. Captures the preview element at 2.5x scale for retina-quality output.

### Data Flow

- **State**: Single `InvoiceData` object held in App.tsx state
- **Updates**: Form changes trigger `onChange` callback, updating state and re-rendering preview
- **Constants**: `INITIAL_INVOICE_DATA` in constants.ts provides default invoice template

### Styling

- **Tailwind CSS**: Loaded via CDN in index.html
- **Custom CSS**: Minimal custom CSS in App.tsx for print media queries
- **Fonts**: Inter (English) and Noto Sans SC (Chinese) via Google Fonts
- **Layout**: Responsive grid system that collapses to single column on mobile, 4/8 split on desktop

### Import Maps

The project uses ES modules via CDN in index.html. When adding new dependencies, update the import map with the appropriate `esm.sh` URLs.

### Print Integration

The app supports direct browser printing. The `@media print` styles hide the form/editor and show only the invoice preview at full width, removing backgrounds and shadows for clean printing.

### Key Type Definitions

Located in `types.ts`:
- `InvoiceData`: Complete invoice structure with seller/buyer info, items, banking details
- `InvoiceItem`: Individual line item with id, description, quantity, and unit price
