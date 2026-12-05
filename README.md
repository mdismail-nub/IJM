# IJM — Privacy-First Browser Utility Platform

This project is built with React 19, TypeScript, TanStack Start, TanStack Router, Tailwind CSS 4, `pdf-lib`, and `qrcode`.

---

## Product Overview

**IJM** is a fast, privacy-conscious online utility platform for students, professionals, freelancers, small businesses, and developers. Every tool and multi-step pipeline runs **100% locally in the browser** without requiring account registration or uploading user documents to an external server.

### 549 Active Browser Tools + 4 Chained Workflows

1. **File Tools (`/file-tools`) — 96 Tools**
   - PDF editing (`pdf-lib` merge, split, compress, rotate, extract, reorder, watermark, page numbers, redact boxes, PDF-A4 presets, form field inspection), image resize/compress/convert/crop/rotate/strip-EXIF/favgen, PNG/JPEG/WebP/SVG magic-byte inspector, PCM WAV audio DSP, subtitle (SRT/VTT) tools, CRC32/ZIP packager, and local file utilities.
2. **Data Tools (`/data-tools`) — 123 Tools**
   - RFC-4180 CSV workbench, deduplication, normalize/trim, ISO dates, column split/merge/join, Excel/JSON/YAML/TOML/XML converters, **Bold Text Generator** (Unicode Sans/Serif/Bold Italic, Markdown, escaped HTML), regex text extraction, and 20 global unit converters.
3. **Business Tools (`/business-tools`) — 82 Tools**
   - Live A4 PDF Invoice, Quotation, Purchase Order & Receipt generators (`pdf-lib`), profit/margin/markup/break-even calculators, compound/amortization/EMI loan calculators, SaaS ARR/MRR/NRR/LTV:CAC metrics, payroll/overtime estimators, IBAN/Luhn validators, and A/B test z-test significance calculators.
4. **Developer Tools (`/developer-tools`) — 134 Tools**
   - JSON/SQL/CSS formatters, regex tester, JWT decoder, LCS diff checker, Web Crypto AES-256-GCM/HMAC/PBKDF2/TOTP security utilities, IPv4/CIDR subnet planners, cron expression builder, WCAG contrast shade fixer, OKLCH/HSL palette/gradient/grid builders, Code-39 SVG barcode & batch QR-ZIP generator, JSON-LD/RSS/robots/OG builders.
5. **Student Tools (`/student-tools`) — 114 Tools**
   - ExamSprint priority study planner, SM-2 spaced repetition intervals, CGPA/GPA/grade calculators, linear/quadratic/cubic/3×3 Gaussian system solvers, numerical Simpson's calculus integrator, projectile/optics/circuit physics calculators, 118-element periodic molar mass & stoichiometry engine, DNA/RNA codon translator, and probability/hypothesis/regression statistics tools.

### Key Discovery & Productivity Features

- **Smart Image-Upload Recommendations**: Local magic-byte header inspection, dimension/aspect ratio detection, alpha transparency detection, extension mismatch warnings, and automatic tool suggestions.
- **Multi-Step Workflows (`/workflows`)**: One-click chained pipelines for Image Optimization, CSV Data Hygiene, PDF Document Prep, and Text Publishing.
- **Command Palette (`Cmd/Ctrl + K`)**: Keyboard-first ranked search, Favorites, and category/workflow quick jumps.
- **Modular Catalog & Lazy Loading**: Lightweight metadata catalogs in `src/lib/catalog/*`, domain engines in `src/lib/engines/*`, and route-level `React.lazy` workspace bundles in `src/routes/tools.$toolSlug.tsx`.

---

## Local Development & Verification

```sh
# 1. Install dependencies
npm install

# 2. Start development server on http://localhost:3000
npm run dev

# 3. Run Vitest & React Testing Library suite
npm test

# 4. Run Node engine & catalog verification suite
npx tsx --test tests/*.test.ts

# 5. Format & lint check
npm run lint

# 6. Build for production
npm run build
```

## Architecture & Security Notes

- **Zero Server File Uploads**: All PDF, image, CSV, WAV, invoice, crypto, and STEM calculations run strictly inside browser memory.
- **Optional Local Storage**: Recent tools, starred favorites, and tool preferences persist locally in `window.localStorage` with one-click reset controls.
- **Configurable Canonical URLs & Dynamic Sitemap**: `src/lib/site-url.ts` reads `VITE_SITE_URL` / `APP_URL` when set, otherwise defaults to the production origin `https://ijmtools.vercel.app`, and powers `/sitemap.xml`.
