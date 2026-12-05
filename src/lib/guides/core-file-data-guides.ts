import type { ToolGuideMap } from "./types";

const LOCAL_PRIVACY =
  "Files and inputs are processed inside your browser tab via Web APIs without uploading document bytes or pasted text to IJM servers. Hosted deployments load cookie-free page-view analytics and Google Fonts.";

export const CORE_FILE_DATA_GUIDES: ToolGuideMap = {
  "merge-pdfs": {
    slug: "merge-pdfs",
    summary:
      "Combine two or more PDF documents into a single ordered PDF file directly inside your browser using pdf-lib.",
    whenToUse:
      "Useful when assembling contracts, signed appendices, scanned receipts, or lecture handouts into one continuous packet before sharing or archiving.",
    steps: [
      "Drop two or more .pdf files into the upload zone or click Load Sample PDFs to test the workflow.",
      "Reorder files with the move-up/move-down controls so chapters or attachments appear in the sequence you want.",
      "Click Merge PDFs to assemble all pages into one combined file and download the result.",
    ],
    inputsAndOutputs: [
      "Inputs: Two or more unencrypted .pdf files (up to 50 MB per file, validated for %PDF header bytes).",
      "Output: Single merged .pdf saved with PDF object streams enabled.",
      "Preserves each source page's original dimensions and orientation.",
    ],
    example: {
      label: "Combining cover letter and resume",
      input: "cover-letter.pdf (1 page) + resume.pdf (2 pages)",
      output: "merged-document.pdf (3 pages in selected order)",
      note: "Page sizes stay independent if cover-letter is A4 and resume is US Letter.",
    },
    limitations: [
      "Password-protected or DRM-encrypted PDFs cannot be opened or merged without unlocking them first.",
      "Very large image-heavy PDFs share your browser tab's available RAM during assembly.",
    ],
    privacyNote: LOCAL_PRIVACY,
    faqs: [
      {
        question: "Does merging alter fonts or vector sharpness?",
        answer:
          "No. Pages are copied structurally from each PDF into the new document without rasterizing text or vector graphics.",
      },
      {
        question: "Can I merge a single file?",
        answer: "At least two PDF files are required to run a merge operation.",
      },
    ],
  },
  "split-pdf": {
    slug: "split-pdf",
    summary:
      "Divide a multi-page PDF into separate single-page or range-based PDF files, or combine selected page ranges into one trimmed document.",
    whenToUse:
      "Helpful when separating chapters from a report, isolating individual invoices from a monthly batch, or removing cover sheets.",
    steps: [
      "Upload one .pdf file (up to 50 MB) or generate a multi-page sample PDF.",
      "Enter comma-separated page numbers or ranges such as 1-3, 5, 7-9, or type all.",
      "Choose whether to combine the selection into one PDF or export each range as its own downloadable PDF.",
    ],
    inputsAndOutputs: [
      "Input: Single unencrypted .pdf file plus range syntax (1-based page indices).",
      "Output: One combined extracted PDF or multiple labeled PDF files per segment.",
      "Invalid or out-of-range page numbers are flagged before any file is built.",
    ],
    example: {
      label: "Splitting a 10-page packet into two handouts",
      input: "packet.pdf with range expression: 1-4, 5-10 (Separate files mode)",
      output: "pages-1-4.pdf (4 pages) and pages-5-10.pdf (6 pages)",
    },
    limitations: [
      "Encrypted PDFs are rejected because pdf-lib cannot decrypt owner/user passwords in this workspace.",
      "Range syntax supports ascending intervals like 3-6, not reversed ranges like 6-3.",
    ],
    privacyNote: LOCAL_PRIVACY,
    faqs: [
      {
        question: "What happens if I enter duplicate pages like 1-3, 2?",
        answer:
          "Combined mode deduplicates flat pages in order of first appearance, while separate-range mode outputs one file per range segment.",
      },
    ],
  },
  "compress-pdf": {
    slug: "compress-pdf",
    summary:
      "Rebuild PDF cross-reference tables with compressed object streams and optionally strip embedded document metadata to trim file size.",
    whenToUse:
      "Use before emailing forms or uploading documents with strict attachment limits when you want cleaner PDF structure without blurring text.",
    steps: [
      "Select an unencrypted .pdf file up to 50 MB.",
      "Choose whether to strip document metadata fields (Title, Author, Subject, Keywords, Creator, Producer).",
      "Run optimization and compare original bytes, compressed bytes, and bytes saved before downloading.",
    ],
    inputsAndOutputs: [
      "Input: .pdf document (up to 50 MB).",
      "Output: Repacked .pdf with object streams enabled and optional empty metadata fields.",
      "Reports exact byte counts before and after re-encoding.",
    ],
    limitations: [
      "Structural repacking does not downsample high-resolution JPEG/PNG images embedded inside PDF pages.",
      "If metadata stripping is unchecked and repacking makes an already packed PDF larger, the original bytes are returned unchanged.",
    ],
    privacyNote: LOCAL_PRIVACY,
    faqs: [
      {
        question: "Why did a scanned PDF barely shrink?",
        answer:
          "Scanned PDFs store most of their bytes inside raster image streams. Repacking PDF objects preserves exact image bytes without lossy recompression.",
      },
    ],
  },
  "rotate-pages": {
    slug: "rotate-pages",
    summary:
      "Rotate all pages or specific page ranges of a PDF by 90, 180, or 270 degrees clockwise while keeping text selectable.",
    whenToUse:
      "Ideal when a scanner feeds landscape tables upside down or sideways within an otherwise portrait document.",
    steps: [
      "Load an unencrypted .pdf file.",
      "Pick a clockwise rotation increment (90°, 180°, or 270°).",
      "Specify all pages or a subset such as 2, 4-6, then download the rotated PDF.",
    ],
    inputsAndOutputs: [
      "Input: .pdf document up to 50 MB and a page range expression.",
      "Output: Updated .pdf adding the rotation increment modulo 360° onto each target page's rotation flag.",
    ],
    limitations: [
      "Cannot modify password-locked PDFs.",
      "Changes the PDF page /Rotate metadata attribute rather than rewriting coordinate streams.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "image-to-pdf": {
    slug: "image-to-pdf",
    summary:
      "Bundle one or more PNG or JPG images into a multi-page PDF with configurable page size, orientation, and margin padding.",
    whenToUse:
      "Useful for turning photographed receipts, whiteboard shots, or exported PNG slides into a single printable PDF.",
    steps: [
      "Add one or more PNG or JPG images in the order you want pages created.",
      "Select Page Size (A4, US Letter, or Fit to Image), Orientation (Auto, Portrait, Landscape), and margin points.",
      "Generate and download the assembled PDF document.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG and JPEG images (validated for dimensions up to 12,000 px / 64 MP).",
      "Settings: A4 (595.28 × 841.89 pt), Letter (612 × 792 pt), or exact Fit; Auto orientation inspects image width vs. height.",
      "Output: Single .pdf containing one page per image.",
    ],
    limitations: [
      "Images are embedded directly as JPG or PNG streams; oversized scans increase output PDF size proportionally.",
      "Fit mode ignores orientation toggles and matches each page directly to image pixel dimensions plus margins.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "pdf-to-jpg": {
    slug: "pdf-to-jpg",
    summary:
      "Extract readable page text and page dimension metadata from a PDF and render styled JPG page preview sheets at 1x, 1.5x, or 2x scale.",
    whenToUse:
      "Handy when you want lightweight image snapshots summarizing each PDF page's extracted text lines or dimensions as standalone JPGs or a ZIP archive.",
    steps: [
      "Drop a PDF up to 50 MB (or load the sample 3-page PDF).",
      "Choose JPEG Quality (slider) and Render Scale (1x, 1.5x, or 2x).",
      "Click Convert to generate per-page JPG images, then save individual pages or download all as a .zip.",
    ],
    inputsAndOutputs: [
      "Input: Unencrypted .pdf up to 50 MB.",
      "Outputs: Individual .jpg files named by page number plus an uncompressed ZIP bundle.",
    ],
    sections: [
      {
        heading: "How rendering works in this tool",
        paragraphs: [
          "This browser converter reads page dimensions and text operators from the PDF structure via pdf-lib and draws clean summary cards onto an HTML5 canvas.",
          "It does not include a full vector graphics or embedded-photo rasterizer, so complex diagrams, custom fonts, or scanned image-only pages render as page metadata cards rather than pixel-exact replicas.",
        ],
      },
    ],
    limitations: [
      "Displays up to 22 extracted text lines per page; scanned image-only PDFs without embedded text streams show page dimension summaries.",
      "Password-protected PDFs cannot be parsed.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "extract-pdf-pages": {
    slug: "extract-pdf-pages",
    summary:
      "Inspect a PDF's page count and create a streamlined PDF containing only the specific page numbers or ranges you select.",
    whenToUse:
      "Use when pulling signed signature pages, specific figures, or a single chapter out of a large manual.",
    steps: [
      "Upload your .pdf file and inspect its detected page count.",
      "Type the pages to keep using comma-separated numbers and ranges (for example: 1, 3-5, 8).",
      "Generate and download the extracted PDF subset.",
    ],
    inputsAndOutputs: [
      "Input: Unencrypted .pdf (max 50 MB) and valid 1-based page list.",
      "Output: New .pdf containing the deduplicated pages in requested order.",
    ],
    limitations: [
      "Document-level bookmarks/outlines from skipped pages are omitted in the extracted copy.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "add-page-numbers-to-pdf": {
    slug: "add-page-numbers-to-pdf",
    summary:
      "Stamp consistent page numbering (plain digits, Page N, or Page N of Total) onto any PDF corner or footer margin.",
    whenToUse:
      "Essential before printing manuscripts, legal exhibits, or combined PDFs created from separate sources.",
    steps: [
      "Load an unencrypted .pdf document.",
      "Pick Position (bottom/top left, center, or right), Number Format, Starting Number, Font Size, and Skip First Page option.",
      "Apply page numbers and download the updated PDF.",
    ],
    inputsAndOutputs: [
      "Formats: 1, Page 1, or 1 / Total (Page N of Total).",
      "Typography: Uses embedded Standard Helvetica font with configurable point size and starting offset.",
    ],
    limitations: [
      "Numbers are drawn near the page margin; pages with full-bleed dark footers may overlap the label.",
      "Uses standard Helvetica encoding, so custom non-Latin scripts in prefixes are stripped.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "add-watermark-to-pdf": {
    slug: "add-watermark-to-pdf",
    summary:
      "Overlay semi-transparent diagonal, centered, or tiled text watermarks across PDF pages with custom color, size, and opacity.",
    whenToUse:
      "Use when marking drafts, confidential client proofs, or sample deliverables prior to distribution.",
    steps: [
      "Upload an unencrypted .pdf file up to 50 MB.",
      "Type your watermark text (such as CONFIDENTIAL or DRAFT) and adjust opacity, font size, hex color, and placement.",
      "Render the watermarked PDF and download the final copy.",
    ],
    inputsAndOutputs: [
      "Placements: Diagonal center, flat horizontal center, or repeating tiled grid.",
      "Style controls: Hex color picker, opacity percentage, and font size.",
    ],
    limitations: [
      "Watermarks are vector text overlays in the PDF rather than flattened raster pixels, so advanced PDF editors can still inspect page layers.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "sign-pdf": {
    slug: "sign-pdf",
    summary:
      "Draw a freehand signature on canvas or type a styled signature and stamp it onto selected PDF pages with an optional date line.",
    whenToUse:
      "Convenient for quickly initialing permission slips, internal approvals, or non-notarized agreements without printing and rescanning.",
    steps: [
      "Upload the PDF you need to sign.",
      "Draw your signature in the canvas pad or switch to typed text mode, and optionally toggle a dated stamp.",
      "Choose target pages (last page, first page, all pages, or specific page) and corner/position, then download the signed PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: Unencrypted .pdf (max 50 MB), pointer/mouse stroke canvas or typed text, placement preset, and ink color.",
      "Output: PDF with the PNG signature graphic (or drawn text stamp) embedded on target pages.",
    ],
    limitations: [
      "Applies a visual ink/image stamp, not a cryptographic X.509 digital certificate signature.",
      "Verify with recipients whether a visual signature satisfies their legal or compliance workflow.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "compare-pdfs": {
    slug: "compare-pdfs",
    summary:
      "Compare two PDF documents page by page using extracted text streams and line-level diff highlighting.",
    whenToUse:
      "Helpful when checking revised contract drafts, updated policy PDFs, or edited syllabi to spot added or deleted clauses.",
    steps: [
      "Upload PDF A (Original) and PDF B (Revised), or load the built-in sample comparison pair.",
      "Inspect the summary metrics for matching, added, and removed lines.",
      "Review page-by-page diff blocks to locate changed wording.",
    ],
    inputsAndOutputs: [
      "Inputs: Two unencrypted .pdf files up to 50 MB each.",
      "Output: Line-by-line addition/removal summary and per-page comparison report.",
    ],
    limitations: [
      "Compares decoded text streams; scanned image-only PDFs without an OCR text layer show no text differences.",
      "Visual layout changes such as shifted margins or swapped images are not flagged unless text content changed.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "resize-images": {
    slug: "resize-images",
    summary:
      "Scale PNG, JPG, or WebP images to exact pixel dimensions or a percentage preset with optional aspect-ratio locking.",
    whenToUse:
      "Ideal for preparing product thumbnails, blog hero graphics, or social avatars to exact width and height requirements.",
    steps: [
      "Drop PNG, JPEG, or WebP images (up to 30 MB each).",
      "Choose Exact Pixels (with optional aspect lock) or Percentage scale (1% to 500%).",
      "Run resize and download updated files individually or in sequence.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPG, JPEG, or WebP images.",
      "Constraints: Validated output dimensions up to 12,000 × 12,000 px and 64 MP ceiling.",
      "Output: Resized image preserving chosen output format and quality.",
    ],
    limitations: [
      "Enlarging small bitmap photos above 100% interpolates pixels and reduces sharpness.",
      "Animated WebP or GIF frames flatten to a single static canvas frame.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "compress-images": {
    slug: "compress-images",
    summary:
      "Reduce PNG, JPG, and WebP file sizes in the browser by tuning quality and optional max-width downscaling with instant size comparison.",
    whenToUse:
      "Great for shrinking camera photos before uploading to CMS forms, portfolios, or email newsletters.",
    steps: [
      "Select one or more PNG, JPEG, or WebP files (up to 25 MB each).",
      "Adjust the quality slider and optional maximum width cap.",
      "Compress and compare original vs. compressed byte totals before downloading.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPG, JPEG, WebP up to 25 MB.",
      "Output: Re-encoded image in WebP, JPEG, or PNG with savings percentage.",
    ],
    limitations: [
      "Lossless PNG outputs ignore quality sliders; switching output format to WebP or JPEG achieves much smaller sizes for photographs.",
      "Strips camera EXIF metadata automatically because browsers decode and redraw pixels onto canvas.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "convert-images": {
    slug: "convert-images",
    summary:
      "Batch-convert images between PNG, JPEG, and WebP formats locally with configurable quality and transparent-to-white background fill for JPEG.",
    whenToUse:
      "Useful when converting transparent PNGs into smaller WebP assets or exporting WebP downloads to universally accepted JPEG files.",
    steps: [
      "Drop one or more PNG, JPG, or WebP images (up to 30 MB).",
      "Select target output format (WebP, JPEG, or PNG) and quality slider.",
      "Convert and download converted images.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPEG, WebP (up to 12,000 px / 64 MP).",
      "Outputs: Converted .webp, .jpg, or .png files.",
    ],
    limitations: [
      "JPEG does not support alpha transparency; transparent areas are filled with a solid background before encoding.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "crop-image": {
    slug: "crop-image",
    summary:
      "Trim images interactively using preset aspect ratios (Free, 1:1, 16:9, 4:3, 3:2, 4:5) or custom pixel coordinates and preview the cropped output.",
    whenToUse:
      "Use to frame portraits cleanly, remove unwanted edges from screenshots, or prepare 16:9 widescreen banners.",
    steps: [
      "Upload a PNG, JPG, or WebP image (up to 25 MB).",
      "Select an aspect ratio preset and adjust crop position and size sliders/coordinates.",
      "Inspect the live cropped preview and export as PNG, JPEG, or WebP.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPG, JPEG, WebP (max 12,000 px / 64 MP).",
      "Presets: Freeform, 1:1 Square, 16:9 Widescreen, 4:3 Classic, 3:2 Photo, 4:5 Portrait.",
    ],
    limitations: [
      "Crop coordinates clamp to whole pixels within the decoded image's natural width and height.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "image-dpi-checker": {
    slug: "image-dpi-checker",
    summary:
      "Inspect natural pixel dimensions, aspect ratio, print size at 300 DPI, and embedded JPEG JFIF / PNG pHYs DPI metadata headers, with optional PNG pHYs injection.",
    whenToUse:
      "Helpful before sending artwork to print shops or checking whether an exported PNG declares 72 DPI or 300 DPI physical resolution.",
    steps: [
      "Upload a PNG, JPEG, or WebP image (up to 50 MB).",
      "Review pixel width/height, megapixels, embedded header DPI (if present), and calculated print dimensions at 72, 150, and 300 DPI.",
      "Optionally inject a custom DPI pHYs chunk into a PNG file and download the updated PNG.",
    ],
    inputsAndOutputs: [
      "Reads: JPEG APP0 JFIF density bytes and PNG pHYs pixel-per-meter chunks.",
      "Writes: PNG pHYs chunk without re-encoding image pixels.",
    ],
    limitations: [
      "WebP files and stripped web images often contain no embedded DPI header; changing DPI metadata updates print scale hints without changing pixel resolution.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "image-to-base64": {
    slug: "image-to-base64",
    summary:
      "Encode images into raw Base64 strings, RFC Data URIs, HTML <img> tags, and CSS background-image snippets for inline embedding.",
    whenToUse:
      "Handy for small UI icons, email templates, single-file HTML demos, or JSON fixtures where external image requests aren't wanted.",
    steps: [
      "Drop a PNG, JPG, WebP, GIF, or SVG file (up to 10 MB; SVG inputs are checked for active scripts).",
      "Inspect byte size vs. encoded Base64 character overhead (~33%).",
      "Copy the Data URI, HTML snippet, CSS rule, or raw Base64 output.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPG, JPEG, WebP, GIF, and static SVG up to 10 MB.",
      "Outputs: Raw Base64, data:<mime>;base64,..., <img> snippet, and CSS url(...) snippet.",
    ],
    limitations: [
      "Base64 increases payload size by roughly 33%, so inline encoding works best for icons and small graphics rather than large photos.",
      "SVGs containing <script>, javascript: links, or inline on*= handlers are blocked at upload.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "extract-image-colors": {
    slug: "extract-image-colors",
    summary:
      "Sample pixels from an uploaded image to extract its dominant color palette with HEX, RGB, HSL, approximate share percentages, and CSS variables.",
    whenToUse:
      "Great for pulling brand palettes from logos, mood-board photography, or product shots when designing matching UI themes.",
    steps: [
      "Drop a PNG, JPG, or WebP image (up to 25 MB).",
      "Choose how many palette colors to extract.",
      "Click any swatch to copy its HEX/HSL code or copy the generated :root CSS custom properties.",
    ],
    inputsAndOutputs: [
      "Inputs: PNG, JPG, JPEG, WebP up to 25 MB.",
      "Outputs: Quantized color swatches with HEX, RGB, HSL, coverage percentage, and CSS variables.",
    ],
    limitations: [
      "Palette quantization groups nearby shades into representative buckets, so subtle gradients collapse into their dominant tones.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "bulk-image-renamer": {
    slug: "bulk-image-renamer",
    summary:
      "Apply prefixes, suffixes, text find/replace, zero-padded numbering, and case formatting across batches of images, then download a renamed ZIP archive.",
    whenToUse:
      "Saves time organizing product catalogs, photo shoots, or asset folders from cryptic camera names like IMG_4821.JPG into clean web filenames.",
    steps: [
      "Drop multiple image files (PNG, JPG, WebP, GIF, or SVG up to 25 MB each).",
      "Set prefix, suffix, find-and-replace text, starting number, zero padding, and case style (lowercase, kebab-case, snake_case, or original).",
      "Preview every old-to-new filename mapping and download the renamed files packaged in a .zip archive.",
    ],
    inputsAndOutputs: [
      "Inputs: Batch of image files.",
      "Outputs: Sanitized unique filenames inside an archive (.zip), with automatic collision suffixes if two outputs match.",
    ],
    limitations: [
      "All renamed files are bundled into a single .zip rather than renaming files in place on your local hard drive.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "favicon-generator": {
    slug: "favicon-generator",
    summary:
      "Build complete website favicon sets (16x16, 32x32, 48x48, 180x180 Apple Touch, 192x192, 512x512, favicon.ico, site.webmanifest, and HTML <link> tags) from an uploaded image or monogram.",
    whenToUse:
      "Use when launching a website or PWA and needing all standard browser, iOS home-screen, and Android manifest icon sizes in one ZIP.",
    steps: [
      "Upload a square logo/icon or design a crisp monogram badge with background color, corner radius, and text/emoji.",
      "Preview every icon size side by side on light and dark browser tab mockups.",
      "Copy the generated <head> HTML tags and download the complete favicon package (.zip).",
    ],
    inputsAndOutputs: [
      "Inputs: Uploaded image or built-in monogram/emoji canvas builder.",
      "Outputs: Multi-resolution PNGs, PNG-wrapped favicon.ico, site.webmanifest JSON, and copyable HTML link snippet.",
    ],
    limitations: [
      "Non-square uploaded images are center-cropped or fit according to canvas bounds; square 512×512+ sources produce sharpest small icons.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "csv-cleaner": {
    slug: "csv-cleaner",
    summary:
      "Interactive spreadsheet workbench to inspect messy CSV files, normalize whitespace and casing, deduplicate rows, standardize dates, split columns, and export clean CSV.",
    whenToUse:
      "Use as an all-in-one staging desk when importing exports from CRMs, billing systems, or survey forms with inconsistent formatting.",
    steps: [
      "Paste CSV text, upload a .csv file (up to 50 MB), or click Load Messy Sample.",
      "Inspect column warnings (like ragged row lengths or replacement characters) and apply cleanup transforms step by step.",
      "Download the cleaned CSV or copy the normalized dataset.",
    ],
    inputsAndOutputs: [
      "Input: RFC-4180 CSV or plain text (.csv, .txt up to 50 MB); UTF-8 BOM stripped automatically.",
      "Output: Normalized CSV table with formula-injection neutralization options and downloadable file.",
    ],
    limitations: [
      "Files saved in legacy Windows-1252 or UTF-16 encoding without conversion to UTF-8 may display replacement characters.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "remove-duplicates": {
    slug: "remove-duplicates",
    summary:
      "Detect and drop duplicate CSV rows globally or based on specific key columns with optional case-insensitive and trimmed matching.",
    whenToUse:
      "Useful for deduplicating mailing lists, SKU inventories, or CRM contact exports where repeated records share the same email or ID.",
    steps: [
      "Load CSV data via upload, paste, or sample dataset.",
      "Select all columns or specific key columns (such as Email) to define uniqueness.",
      "Toggle case-insensitive or trim-whitespace matching, run deduplication, and export the unique rows.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV table up to 50 MB plus key column selection.",
      "Output: Deduplicated CSV preserving the first occurrence of each key combination, plus removed-row count.",
    ],
    limitations: [
      "Keeps the first matching row in file order; it does not merge non-empty fields from later duplicate rows.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "trim-normalize": {
    slug: "trim-normalize",
    summary:
      "Clean selected CSV columns by removing leading/trailing spaces, collapsing double spaces, and converting text to UPPER, lower, or Title Case.",
    whenToUse:
      "Helpful when contact names or city fields arrive with messy spacing and mixed capitalization before database import.",
    steps: [
      "Paste or upload a CSV dataset.",
      "Choose target columns (or leave all selected), enable whitespace trimming/space collapsing, and pick a casing rule.",
      "Preview modified cell counts and download the cleaned CSV.",
    ],
    inputsAndOutputs: [
      "Options: Trim leading/trailing spaces, collapse repeated internal whitespace, and None / UPPER / lower / Title Case.",
      "Output: Updated CSV plus exact count of changed cells.",
    ],
    limitations: [
      "Title Case capitalizes every word uniformly (so acronyms like 'USA' become 'Usa' unless excluded from target columns).",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "date-standardizer": {
    slug: "date-standardizer",
    summary:
      "Parse mixed date strings in a CSV column (ISO, slash dates, and named months) and convert them consistently to YYYY-MM-DD, DD/MM/YYYY, or MM/DD/YYYY.",
    whenToUse:
      "Essential when merging spreadsheets exported from US and European regions that mix formats like 15/04/2026 and Oct 27, 2026.",
    steps: [
      "Load CSV data and select the column containing date values.",
      "Pick Source Date Order (Auto, YMD, MDY, or DMY) to resolve ambiguous numeric dates like 04/05/2026.",
      "Choose target output format (ISO YYYY-MM-DD recommended) and review any skipped unparseable rows.",
    ],
    inputsAndOutputs: [
      "Parses: YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY, and 'Oct 27, 2026' / '27 Oct 2026'.",
      "Safety: Ambiguous dates in Auto mode (both numbers <= 12 and unequal) are preserved untouched and logged as warnings.",
    ],
    limitations: [
      "Two-digit years (like 10/27/26) and time-of-day components are not converted into 4-digit formatted dates.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "column-splitter": {
    slug: "column-splitter",
    summary:
      "Split one CSV column into multiple numbered columns around any delimiter (such as pipe, comma, hyphen, or space) with optional removal of the source column.",
    whenToUse:
      "Great for separating 'First Last' names, 'City, State' cells, or 'Plan | Billing' fields into structured columns.",
    steps: [
      "Upload or paste a CSV dataset and pick the column to split.",
      "Enter a delimiter string and optional prefix for newly generated column headers.",
      "Choose whether to retain or replace the original column, then download the expanded CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV dataset, source column index, non-empty delimiter string, header prefix.",
      "Output: CSV padded uniformly across rows to the maximum split segment count.",
    ],
    limitations: [
      "Splits on exact string occurrences (not regular expressions), so inconsistent separators should be normalized first.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "csv-json": {
    slug: "csv-json",
    summary:
      "Bidirectional converter between RFC-4180 CSV spreadsheets and JSON arrays, with optional type inference and nested-object dot-notation flattening.",
    whenToUse:
      "Useful for turning spreadsheet exports into API seed fixtures or flattening JSON API responses into Excel-ready CSV tables.",
    steps: [
      "Choose conversion direction (CSV → JSON or JSON → CSV).",
      "Paste input or drop a .csv/.json/.tsv file (up to 10 MB).",
      "Configure pretty-printing, type inference (booleans/numbers/null), or nested object flattening, then copy or download.",
    ],
    inputsAndOutputs: [
      "CSV → JSON: Converts header + rows into an array of JSON objects.",
      "JSON → CSV: Requires a non-empty JSON array of objects; flattens nested keys with dot notation (e.g., user.email).",
    ],
    limitations: [
      "CSV cells with leading zeros (like ZIP code '02110') convert to number 2110 if type inference is enabled.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "excel-to-csv": {
    slug: "excel-to-csv",
    summary:
      "Parse multi-sheet Excel workbooks (.xlsx), SpreadsheetML XML, or TSV/CSV files in the browser, preview each sheet, and download sheets as clean CSV.",
    whenToUse:
      "Ideal when extracting data from multi-tab Excel workbooks without opening desktop spreadsheet software.",
    steps: [
      "Drop an .xlsx, .xls (XML), .tsv, or .csv file (up to 25 MB) or load the sample workbook.",
      "Select a worksheet tab from the detected sheets list to inspect rows and headers.",
      "Download the active sheet as a .csv file or copy CSV text.",
    ],
    inputsAndOutputs: [
      "Supported inputs: .xlsx (ZIP OOXML worksheets + shared strings), SpreadsheetML .xml, .tsv, and .csv.",
      "Output: UTF-8 CSV per selected worksheet.",
    ],
    limitations: [
      "Legacy binary BIFF8 .xls files (Excel 97–2003 binary format) are not supported; save them as .xlsx or XML first.",
      "Formulas show cached values stored inside the workbook rather than re-evaluating Excel macros.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "csv-column-extractor": {
    slug: "csv-column-extractor",
    summary:
      "Pick and reorder specific columns from a CSV file while dropping unneeded fields before exporting a leaner spreadsheet.",
    whenToUse:
      "Helpful when removing internal IDs or sensitive columns before sharing a dataset with external collaborators.",
    steps: [
      "Paste or upload CSV data.",
      "Toggle the columns you want to keep and adjust their output order.",
      "Copy or download the filtered CSV containing only selected columns.",
    ],
    inputsAndOutputs: [
      "Input: Comma-delimited CSV text or uploaded CSV.",
      "Output: Reordered CSV subset preserving row alignment.",
    ],
    limitations: ["Requires at least one selected column before export."],
    privacyNote: LOCAL_PRIVACY,
  },
  "csv-delimiter-converter": {
    slug: "csv-delimiter-converter",
    summary:
      "Auto-detect whether tabular data uses comma, semicolon, tab, or pipe delimiters and re-serialize it cleanly with your target separator.",
    whenToUse:
      "Essential when European Excel exports use semicolons (;) where a downstream importer expects commas (,) or tabs (TSV).",
    steps: [
      "Paste or load delimited text; inspect the auto-detected source delimiter.",
      "Choose target output delimiter (comma, semicolon, tab, or pipe).",
      "Copy or download the re-delimited file with cells properly quoted.",
    ],
    inputsAndOutputs: [
      "Delimiters: Comma (,), Semicolon (;), Tab (\\t), and Pipe (|).",
      "Output: Properly RFC-4180 escaped text using the chosen delimiter.",
    ],
    limitations: [
      "Automatic delimiter detection inspects sample rows; override manually if header cells contain punctuation matching another delimiter.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "excel-formula-helper": {
    slug: "excel-formula-helper",
    summary:
      "Interactive builder and syntax reference for common Excel and Google Sheets formulas including XLOOKUP, INDEX/MATCH, SUMIFS, IFERROR, and TEXTSPLIT.",
    whenToUse:
      "Use when assembling multi-argument spreadsheet formulas quickly without hunting down exact parameter order and quotation rules.",
    steps: [
      "Search or pick a spreadsheet function from the curated catalog.",
      "Fill in cell ranges, lookup values, criteria, or fallback labels in the guided inputs.",
      "Copy the generated formula directly into Excel or Google Sheets.",
    ],
    inputsAndOutputs: [
      "Covers lookup, conditional aggregation, logical error wrapping, text, and date functions.",
      "Output: Copy-ready Excel/Sheets formula string starting with =.",
    ],
    limitations: [
      "Functions like XLOOKUP and TEXTSPLIT require Excel 365/2021+ or current Google Sheets; older Excel versions should use INDEX/MATCH.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "compare-csv-files": {
    slug: "compare-csv-files",
    summary:
      "Compare two CSV tables by a shared key column (or row position) to identify added rows, removed rows, and exact cell-by-cell value changes.",
    whenToUse:
      "Great for auditing price-list updates, monthly payroll exports, or customer roster changes between two snapshots.",
    steps: [
      "Paste or upload Baseline CSV (A) and Updated CSV (B).",
      "Choose the key column (like SKU or Email) used to match records across files.",
      "Inspect added, removed, and modified cells side by side.",
    ],
    inputsAndOutputs: [
      "Inputs: Two CSV datasets with matching header structure or key columns.",
      "Output: Categorized diff table showing old vs. new cell values.",
    ],
    limitations: [
      "Duplicate key values in the same file match first-come; deduplicate key columns first for deterministic results.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "json-to-excel": {
    slug: "json-to-excel",
    summary:
      "Flatten JSON arrays of objects into multi-column tables and export a real .xlsx Excel workbook generated locally in the browser.",
    whenToUse:
      "Ideal when sharing REST API payloads or analytics JSON logs with finance or operations teammates who prefer Excel workbooks.",
    steps: [
      "Paste a JSON array of objects (e.g., API user or order records) and set a sheet name.",
      "Preview detected flattened columns (such as address.city) and row values.",
      "Click Export .xlsx to download a real OpenXML Excel workbook.",
    ],
    inputsAndOutputs: [
      "Input: Valid JSON array of objects (nested objects flatten using dot notation; arrays serialize compactly).",
      "Output: Valid .xlsx file readable in Microsoft Excel, Apple Numbers, LibreOffice, and Google Sheets.",
    ],
    limitations: [
      "Root value must be a non-empty JSON array of plain objects rather than a top-level primitive or single object.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "word-counter": {
    slug: "word-counter",
    summary:
      "Count words, characters (with and without spaces), sentences, paragraphs, lines, reading time, and speaking time in real time.",
    whenToUse:
      "Useful for checking essay word limits, meta descriptions, social captions, or presentation script lengths.",
    steps: [
      "Type or paste any text into the editor box.",
      "Read live word, character, sentence, and paragraph counters above and beside the text.",
      "Use reading (~200 wpm) and speaking (~130 wpm) estimates to gauge pacing.",
    ],
    inputsAndOutputs: [
      "Input: Any typed or pasted plain-text passage.",
      "Outputs: Live counts for words, characters, characters excluding whitespace, sentences, paragraphs, lines, and reading/speaking minutes.",
    ],
    limitations: [
      "Reading and speaking durations use standard average rates and vary by technical density or speaker cadence.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "case-converter": {
    slug: "case-converter",
    summary:
      "Transform text cleanly between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, and kebab-case.",
    whenToUse:
      "Saves retyping when fixing ALL CAPS emails, standardizing blog titles, or converting field names into code identifiers.",
    steps: [
      "Paste or type text into the input panel.",
      "Click the target case mode button.",
      "Copy the converted output or switch modes to compare formats.",
    ],
    inputsAndOutputs: [
      "Input: Single-line or multi-line plain text.",
      "Modes: UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case.",
    ],
    limitations: [
      "Title Case and Sentence case follow general English capitalization rules and do not look up brand-specific casing like 'iPhone' or 'macOS'.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "remove-line-breaks": {
    slug: "remove-line-breaks",
    summary:
      "Strip awkward hard line wraps copied from PDFs or emails, optionally preserving double-newline paragraph breaks and repairing hyphenated line-end words.",
    whenToUse:
      "Ideal when pasting multi-column academic PDFs or narrow terminal text into a word processor.",
    steps: [
      "Paste wrapped text containing unwanted mid-sentence newlines.",
      "Choose whether to preserve paragraph gaps (blank lines) and de-hyphenate split words.",
      "Copy the unwrapped prose.",
    ],
    inputsAndOutputs: [
      "Input: Text containing hard newline line wraps.",
      "Options: Preserve paragraph breaks, join hyphenated words across breaks, and collapse extra spaces.",
    ],
    limitations: [
      "Bullet lists without blank lines between items may merge into a single paragraph unless kept separated by blank lines.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "find-replace": {
    slug: "find-replace",
    summary:
      "Run literal or safe regular-expression search and replace across multi-line text with match counts, case sensitivity, and whole-word toggles.",
    whenToUse:
      "Handy for batch-updating URLs, renaming variables in config snippets, or cleaning recurring typos in long drafts.",
    steps: [
      "Paste source text into the editor.",
      "Enter Find query and Replacement text, toggling Regular Expression, Case Sensitive, or Whole Word as needed.",
      "Inspect match count and copy the updated text.",
    ],
    inputsAndOutputs: [
      "Inputs: Source text, literal or regex Find pattern, and replacement string.",
      "Outputs: Updated text plus exact match replacement count (RegExp guarded against excessive backtracking).",
    ],
    limitations: [
      "Rejects overly complex nested-quantifier regex patterns to protect your browser tab from freezing.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "text-sorter": {
    slug: "text-sorter",
    summary:
      "Sort multi-line lists alphabetically (A–Z / Z–A), naturally by numeric value, by line length, or shuffled randomly using Web Crypto randomness.",
    whenToUse:
      "Useful for alphabetizing bibliographies, ordering version strings like v2 before v10, or organizing log entries.",
    steps: [
      "Paste a newline-separated list.",
      "Select Sort Order (A–Z, Z–A, Numeric, Length, Reverse, or Shuffle) plus case-insensitive and trim options.",
      "Copy the sorted list.",
    ],
    inputsAndOutputs: [
      "Input: Newline-delimited list of text or numeric items.",
      "Orders: Alphabetical, reverse alphabetical, natural numeric, shortest/longest length, and cryptographic Fisher-Yates shuffle.",
    ],
    limitations: [
      "Operates line by line; multi-line records should be flattened to one line per entry first.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "duplicate-line-remover": {
    slug: "duplicate-line-remover",
    summary:
      "Remove repeated lines from any list while optionally ignoring case, trimming surrounding whitespace, and sorting unique entries.",
    whenToUse:
      "Quickly clean email lists, keyword lists, or server IP exports to keep only distinct lines.",
    steps: [
      "Paste lines into the text area.",
      "Enable Case Insensitive, Trim Whitespace, or Ignore Blank Lines toggles as needed.",
      "Review unique vs. removed line counts and copy the deduplicated output.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line text list with matching options.",
      "Outputs: Clean deduplicated lines plus summary counters for total, kept, and removed lines.",
    ],
    limitations: [
      "Preserves the first occurrence of each distinct line unless alphabetical sorting is selected.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "lorem-ipsum-generator": {
    slug: "lorem-ipsum-generator",
    summary:
      "Generate clean placeholder paragraphs, sentences, words, or HTML <p>-wrapped filler copy for wireframes and layout prototypes.",
    whenToUse:
      "Use when testing line heights, responsive card wrapping, and typography balance before final client copy is ready.",
    steps: [
      "Choose output unit (Paragraphs, Sentences, or Words) and quantity.",
      "Optionally toggle starting with classic 'Lorem ipsum dolor sit amet...' and HTML paragraph tags.",
      "Click Generate and copy the placeholder text.",
    ],
    inputsAndOutputs: [
      "Inputs: Quantity count, unit selector, and optional HTML wrapper toggle.",
      "Outputs: Plain-text or <p>-wrapped placeholder copy ready for wireframes.",
    ],
    limitations: [
      "Generates Latin-based placeholder text; replace with real target-language copy before publishing to verify layout and SEO.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "markdown-to-html": {
    slug: "markdown-to-html",
    summary:
      "Convert Markdown headings, bold/italic spans, checklists, links, tables, blockquotes, and fenced code blocks into sanitized HTML markup.",
    whenToUse:
      "Useful when preparing documentation, release notes, or newsletter snippets for CMS systems expecting raw HTML.",
    steps: [
      "Paste or type Markdown syntax in the source editor.",
      "Switch between escaped HTML preview and raw generated HTML source.",
      "Copy the clean HTML output or download it as an .html file.",
    ],
    inputsAndOutputs: [
      "Supports headings (#–######), lists, GFM task checklists, tables, blockquotes, inline code, fenced code blocks, links, and images.",
      "Security: Dangerous protocols like javascript: and data:text/html are blocked in URL attributes.",
    ],
    limitations: [
      "Raw inline HTML tags in Markdown are escaped rather than passed through unescaped to prevent script injection.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "html-to-markdown": {
    slug: "html-to-markdown",
    summary:
      "Convert clean HTML headings, paragraphs, lists, links, emphasis tags, tables, and code blocks back into readable Markdown syntax.",
    whenToUse:
      "Helpful when migrating web articles or CMS exports into Git repositories, Notion, or static site Markdown files.",
    steps: [
      "Paste HTML markup into the input panel.",
      "Inspect the generated Markdown output immediately.",
      "Copy the Markdown or export as a .md file.",
    ],
    inputsAndOutputs: [
      "Input: HTML fragment or article markup.",
      "Output: Clean Markdown mapping <h1>–<h6>, <strong>/<b>, <em>/<i>, <a>, lists, blockquotes, code blocks, and tables.",
    ],
    limitations: [
      "Complex nested CSS grid layouts, inline styles, and interactive <script>/<style> blocks are stripped rather than represented in Markdown.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "markdown-editor": {
    slug: "markdown-editor",
    summary:
      "Side-by-side Markdown writing studio with quick formatting toolbar buttons, live word/read-time stats, safe React preview rendering, and .MD/.HTML export.",
    whenToUse:
      "Use for drafting README files, changelogs, or documentation notes with live formatted preview and zero server saving.",
    steps: [
      "Type Markdown directly or insert templates with the toolbar (H2, Bold, Checklist, Table, Code Block).",
      "Inspect the live rendered preview pane alongside word, character, and read-time stats.",
      "Export as .md source, copy sanitized HTML, or download a complete HTML document.",
    ],
    inputsAndOutputs: [
      "Inputs: Plain Markdown text.",
      "Outputs: Safe React-rendered preview, .md source download, and sanitized .html export.",
    ],
    sections: [
      {
        heading: "Safe preview rendering",
        paragraphs: [
          "The live preview parses headings, paragraphs, checklists, code blocks, emphasis, and links directly into React elements without using raw HTML injection.",
          "Unsafe URL schemes such as javascript: are stripped from links in both the live preview and exported HTML.",
        ],
      },
    ],
    limitations: [
      "Drafts live only in the active tab; download your .md file before closing or refreshing the browser.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "citation-generator": {
    slug: "citation-generator",
    summary:
      "Format structured bibliography entries and matching in-text parenthetical citations across APA 7th, MLA 9th, Chicago, Harvard, and IEEE styles.",
    whenToUse:
      "Helpful for students and researchers formatting books, journal articles, or web sources cleanly without copying broken punctuation.",
    steps: [
      "Choose citation style (APA 7th, MLA 9th, Chicago, Harvard, or IEEE) and source type (Webpage, Journal Article, or Book).",
      "Enter author(s), title, publication year, publisher/journal, URL, and optional DOI.",
      "Copy both the full reference list entry and the corresponding in-text citation.",
    ],
    inputsAndOutputs: [
      "Styles: APA 7th, MLA 9th, Chicago (Notes/Author-Date style), Harvard, and IEEE numbered format.",
      "Normalizes bare DOIs into https://doi.org/... links when provided.",
    ],
    limitations: [
      "Always verify edge-case institutional rules (corporate authors, multiple editors, or legal statutes) against your department's official style manual.",
    ],
    privacyNote: LOCAL_PRIVACY,
  },
  "bold-text-generator": {
    slug: "bold-text-generator",
    summary:
      "Convert plain text into five bold formats side by side: Unicode Sans-Serif Bold, Unicode Serif Bold, Unicode Bold Italic, Markdown **bold**, and HTML <strong>.",
    whenToUse:
      "Use Markdown or HTML modes for accessible websites and docs, or Unicode bold symbols for social bios and captions that lack rich-text editors.",
    steps: [
      "Type or paste a heading, caption, or phrase into the input field.",
      "Inspect all five variants generated live, noting the accessibility label on each mode.",
      "Copy the variant that fits your destination platform.",
    ],
    inputsAndOutputs: [
      "Semantic modes: Markdown (**text** with escaped formatting chars) and HTML (<strong> with escaped <, >, &, quotes).",
      "Visual Unicode modes: Mathematical Sans-Serif Bold, Mathematical Bold Serif, and Bold Italic (ASCII letters and supported digits mapped to Unicode code points).",
    ],
    limitations: [
      "Unicode mathematical bold characters are visual symbols rather than true font weights—screen readers may spell them aloud letter-by-letter, and bold-italic has no Unicode digit block.",
      "Accented or non-Latin characters stay unstyled in Unicode modes.",
    ],
    privacyNote: LOCAL_PRIVACY,
    faqs: [
      {
        question: "Which bold format should I use for websites or headings?",
        answer:
          "Use Markdown **bold** or HTML <strong> so search engines index the actual words and screen readers announce them naturally.",
      },
    ],
  },
};
