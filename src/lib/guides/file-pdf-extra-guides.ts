import type { ToolGuideMap } from "./types";

const FILE_PRIVACY =
  "PDFs, archives, binary files, and metadata stay strictly inside browser memory via pdf-lib, DataView, and Web Crypto—zero files are transmitted to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const FILE_PDF_EXTRA_GUIDES: ToolGuideMap = {
  "pdf-metadata-viewer": {
    slug: "pdf-metadata-viewer",
    summary:
      "Inspect a PDF's Title, Author, Subject, Keywords, Creator, Producer, total page count, and per-page point/inch dimensions locally.",
    whenToUse:
      "Run before publishing reports or court filings externally to confirm page sizes (A4 vs Letter) and verify whether hidden author/software tags remain embedded.",
    steps: [
      "Upload an unencrypted .pdf document.",
      "Review extracted document-info properties alongside the per-page dimension and rotation table.",
    ],
    inputsAndOutputs: [
      "Input: Single unencrypted .pdf file.",
      "Outputs: Metadata metrics (Pages, Title, Author, Producer) and up to 50 rows of page dimensions (pt, inches, rotation angle).",
    ],
    limitations: [
      "Inspects standard PDF Info dictionary fields exposed by pdf-lib; custom XML XMP packets may contain extra properties beyond the core fields.",
      "Password-protected PDFs cannot be opened without unlocking first.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-metadata-editor": {
    slug: "pdf-metadata-editor",
    summary:
      "Update PDF Title, Author, Subject, and Keywords fields—or wipe all identifying PDF Info metadata fields cleanly before sharing.",
    whenToUse:
      "Essential before distributing anonymized RFP bids, whistleblower attachments, or SEO-titled whitepapers.",
    steps: [
      "Upload an unencrypted .pdf file.",
      "Either type new Title, Author, Subject, and comma-separated Keywords—or check Strip all identifying metadata cleanly.",
      "Download the updated PDF copy.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf file, optional metadata text fields, and Strip-all checkbox.",
      "Output: Modified .pdf file with updated or cleared PDF Info properties.",
    ],
    limitations: [
      "Clears Info dictionary strings via pdf-lib (Title, Author, Subject, Keywords, Creator, Producer); visible text inside pages and raw XMP streams are untouched.",
      "Cannot modify encrypted PDFs.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-remove-pages": {
    slug: "pdf-remove-pages",
    summary:
      "Delete unwanted pages or hyphenated ranges (such as 2, 4-6) from an existing PDF document and download the trimmed result.",
    whenToUse:
      "Great for removing blank scanner back-sides, internal cover memos, or appendix sheets prior to emailing a contract.",
    steps: [
      "Upload one .pdf document.",
      "Enter 1-based pages or ranges under Pages to Remove (e.g., 1, 3-4).",
      "Download the trimmed PDF containing all remaining pages in original order.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf file and comma-separated removal range expression.",
      "Output: New .pdf omitting the selected pages.",
    ],
    limitations: [
      "Removing every page in the document is blocked cleanly with a validation message.",
      "Encrypted PDFs are unsupported.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-reorder-pages": {
    slug: "pdf-reorder-pages",
    summary:
      "Arrange existing PDF pages into any custom sequence (e.g., 3, 1, 2, 4) locally using zero-loss page copying.",
    whenToUse:
      "Useful when a cover sheet ended up at the back of a scanned packet or exhibit pages were compiled out of order.",
    steps: [
      "Upload your unencrypted .pdf file.",
      "Enter the desired 1-based New Page Order separated by commas.",
      "Download the reordered PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf file and comma-separated 1-based page list.",
      "Output: New .pdf assembled in the exact order typed.",
    ],
    limitations: [
      "Out-of-bounds page indices trigger an error; you may omit pages you do not list or repeat indices intentionally.",
      "Bookmarks/outline links pointing to old page references are not rewritten.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-reverse-pages": {
    slug: "pdf-reverse-pages",
    summary:
      "Invert an entire PDF backwards from page N down to page 1 in a single click without altering vector sharpness.",
    whenToUse: "Fixes stacks fed upside-down/back-to-front through a single-pass document scanner.",
    steps: [
      "Drop your .pdf file into the workspace.",
      "Run the tool and download the page-reversed PDF.",
    ],
    inputsAndOutputs: [
      "Input: Single unencrypted .pdf document.",
      "Output: Reversed .pdf file (page N first, page 1 last).",
    ],
    limitations: [
      "Rotates page order only—page content orientation remains unchanged (pair with Rotate Pages if sheets are also upside down).",
      "Requires unencrypted PDFs.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-duplicate-pages": {
    slug: "pdf-duplicate-pages",
    summary:
      "Repeat chosen PDF pages (such as label templates or blank worksheets) multiple copies inside one multi-page document.",
    whenToUse:
      "Handy when printing two-up badges, duplicate receipt forms, or multi-copy signature sheets from a single master page.",
    steps: [
      "Upload a .pdf document.",
      "Specify Pages to Duplicate (e.g., 1, 3) and Total Copies per Selected Page.",
      "Download the expanded PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf file, page range expression, and repeat count per selected page.",
      "Output: PDF containing duplicated page sequences.",
    ],
    limitations: [
      "Total page output scales linearly with copies requested, so huge copy counts increase PDF generation time.",
      "Unselected pages appear once in sequence.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-insert-blank-pages": {
    slug: "pdf-insert-blank-pages",
    summary:
      "Insert matching-size blank separator sheets either after every page (for single-sided duplex printing notes) or after a specific page number.",
    whenToUse:
      "Helpful before double-sided book printing so chapters start on right-hand pages or every printed slide gets a blank note sheet opposite.",
    steps: [
      "Upload your unencrypted .pdf file.",
      "Select Insertion Mode (after every page vs after specific page number) and Page Number if specific.",
      "Download the padded PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf document, insertion mode, and optional target page index.",
      "Output: PDF containing inserted blank pages matching neighboring page dimensions.",
    ],
    limitations: [
      "Inserts truly empty blank pages without ruled lines or headers.",
      "Encrypted PDFs are rejected cleanly.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-crop-margins": {
    slug: "pdf-crop-margins",
    summary:
      "Trim uniform top, bottom, left, and right margins (specified in typographic points, where 72 pt = 1 inch) via PDF CropBox bounds.",
    whenToUse:
      "Useful for cutting excessive whitespace off scanned journal margins or trimming printer bleed borders cleanly.",
    steps: [
      "Upload your .pdf file.",
      "Enter Top, Bottom, Left, and Right Trim values in points (e.g., 36 pt = 0.5 inch).",
      "Download the cropped PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf document and four edge trim measurements (points).",
      "Output: PDF with adjusted per-page CropBox coordinates.",
    ],
    limitations: [
      "Adjusts visible PDF CropBox bounds rather than deleting underlying clipped vector paths outside the frame, so hidden margin text may remain in raw PDF streams.",
      "Uniform trims exceeding a page's width or height are clamped safely.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-resize-page-size": {
    slug: "pdf-resize-page-size",
    summary:
      "Proportionally scale and center every PDF page onto uniform A4, US Letter, US Legal, or A5 paper sheets.",
    whenToUse:
      "Fixes mixed-dimension PDF packets (e.g., receipt photos combined with Letter forms) before uniform office printing or binding.",
    steps: [
      "Upload an unencrypted .pdf file.",
      "Choose Target Paper Size (A4, US Letter, US Legal, or A5).",
      "Download the standardized PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf document and standard paper size selector.",
      "Output: PDF with uniform page boxes preserving original aspect ratios via centered scaling.",
    ],
    limitations: [
      "Embeds existing pages onto standard portrait sheet sizes; landscape spreads scale proportionally to fit width with vertical letterboxing.",
      "Encrypted PDFs cannot be embedded.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-flatten-forms": {
    slug: "pdf-flatten-forms",
    summary:
      "Convert interactive AcroForm text inputs, checkboxes, and dropdowns into static non-editable PDF page graphics.",
    whenToUse:
      "Important before archiving filled tax, HR, or onboarding PDFs so recipients cannot accidentally alter submitted form fields.",
    steps: [
      "Upload a fillable .pdf containing AcroForm fields.",
      "Run flattening and verify the count of fields flattened.",
      "Download the locked static PDF.",
    ],
    inputsAndOutputs: [
      "Input: Fillable .pdf document.",
      "Outputs: Count of flattened AcroForm fields and static downloadable PDF.",
    ],
    limitations: [
      "Flattening is irreversible—save an editable copy first if you might revise answers later.",
      "Dynamic XFA XML forms (older Adobe LiveCycle forms) are not standard AcroForms and may not flatten via pdf-lib.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-form-field-inspector": {
    slug: "pdf-form-field-inspector",
    summary:
      "Enumerate every interactive AcroForm field name and field class (TextField, CheckBox, Dropdown, RadioGroup) inside an uploaded PDF.",
    whenToUse:
      "Saves inspecting raw PDF internals when mapping CRM or backend automation scripts that populate PDF templates programmatically.",
    steps: [
      "Upload a fillable .pdf form.",
      "Inspect the resulting table of exact field names and AcroForm widget types.",
    ],
    inputsAndOutputs: [
      "Input: Unencrypted .pdf document.",
      "Outputs: Total AcroForm field count and indexed Name/Type table.",
    ],
    limitations: [
      "Lists AcroForm fields only; flat scanned forms with drawn boxes have 0 interactive fields.",
      "Proprietary XFA form schemas are outside AcroForm inspection.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-text-extractor": {
    slug: "pdf-text-extractor",
    summary:
      "Scan raw PDF content streams locally for uncompressed ASCII Tj literal text strings without external OCR or server uploads.",
    whenToUse:
      "Handy for quick inspection of plain uncompressed text PDFs (or files created by lightweight PDF libraries) directly inside browser memory.",
    steps: [
      "Upload an unencrypted .pdf file.",
      "Inspect extracted uncompressed ASCII text strings and page count metrics.",
    ],
    inputsAndOutputs: [
      "Input: .pdf file.",
      "Outputs: Page count, extracted string count, and concatenated readable literal text.",
    ],
    limitations: [
      "Lightweight parser scans uncompressed ASCII Tj operators only—PDFs using FlateDecode compressed streams, CID font encodings, or scanned images require full PDF.js/OCR extraction.",
      "Does not reconstruct multi-column layout spacing.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-to-png-pages": {
    slug: "pdf-to-png-pages",
    summary:
      "Compute exact pixel resolution packages at 1x–3x scale multipliers for every PDF page and bundle page-size spec sheets in a ZIP archive.",
    whenToUse:
      "Useful when planning target raster export pixel dimensions across multi-page mixed-size PDFs (pair with PDF to JPG Converter for canvas preview renders).",
    steps: [
      "Upload an unencrypted .pdf file.",
      "Choose Resolution Scale (1–3x).",
      "Inspect computed target pixels and download the page-spec ZIP archive.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf document and 1–3x integer/decimal scale multiplier.",
      "Outputs: Page count, target pixel dimension readout, and ZIP archive containing per-page dimension spec text files.",
    ],
    limitations: [
      "Outputs per-page raster sizing specs inside a ZIP rather than decoding arbitrary vector fonts/paths into PNG bitmaps; use PDF to JPG Converter for client-side summary card rendering.",
      "Encrypted PDFs are rejected cleanly.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-to-webp-pages": {
    slug: "pdf-to-webp-pages",
    summary:
      "Audit every PDF page's exact dimensions at 72–300 DPI and estimate target WebP pixel widths, heights, and approximate compressed sizes.",
    whenToUse:
      "Helpful when sizing flipbook thumbnails, web slide previews, or print-vs-screen raster budgets before exporting assets.",
    steps: [
      "Upload an unencrypted .pdf file.",
      "Set Target DPI (72–300).",
      "Inspect the per-page pixel dimensions and estimated WebP footprint table.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf file and Target DPI setting.",
      "Output: Table mapping up to 40 pages to exact pixel sizes and rough WebP KB estimates.",
    ],
    limitations: [
      "Performs a read-only dimension and file-size audit rather than rasterizing PDF pages to .webp images.",
      "Estimated WebP sizes use a general compression heuristic; photographic vs plain-text pages vary significantly.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "text-to-pdf": {
    slug: "text-to-pdf",
    summary:
      "Convert plain UTF-8 text or uploaded .txt/.log files into a clean paginated A4 PDF with custom document title, automatic word wrapping, and adjustable font size.",
    whenToUse:
      "Convenient for turning README notes, server log excerpts, or plain-text drafts into shareable A4 PDFs quickly.",
    steps: [
      "Paste text into Document Text or upload a .txt/.log file.",
      "Set Document Title and Font Size (8–20 pt).",
      "Generate and download the paginated A4 PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: Plain text or .txt/.log file, title string, and font size in points.",
      "Output: Multi-page A4 .pdf rendered with Helvetica fonts via pdf-lib.",
    ],
    limitations: [
      "Uses standard PDF Helvetica WinAnsi encoding, so non-Latin scripts or emoji outside WinAnsi may error or substitute unless stripped.",
      "Fixed A4 portrait page sizing.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "markdown-to-pdf": {
    slug: "markdown-to-pdf",
    summary:
      "Render Markdown headings (#, ##), bullet points, and body paragraphs into a cleanly spaced multi-page A4 PDF locally.",
    whenToUse:
      "Handy when generating crisp meeting handouts, SOP sheets, or technical specs straight from .md files without installing Pandoc or LaTeX.",
    steps: [
      "Upload a .md/.txt file or paste Markdown into Markdown Content.",
      "Generate and download the formatted A4 PDF.",
    ],
    inputsAndOutputs: [
      "Input: Markdown text or .md file.",
      "Output: Styled A4 .pdf file with hierarchical heading spacing.",
    ],
    limitations: [
      "Supports core structural elements (headings, bullets, paragraphs) via Helvetica fonts rather than full GFM tables, embedded images, or LaTeX math.",
      "Characters outside PDF WinAnsi encoding must be avoided or converted to ASCII.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "csv-table-to-pdf": {
    slug: "csv-table-to-pdf",
    summary:
      "Turn CSV spreadsheet rows into a landscape paginated A4 PDF table with repeating column headers across pages.",
    whenToUse:
      "Useful when emailing ledger extracts, roster sheets, or inventory exports to recipients who prefer printable PDFs over CSV spreadsheets.",
    steps: [
      "Upload a .csv file or paste CSV data into CSV Input.",
      "Generate and download the landscape table PDF.",
    ],
    inputsAndOutputs: [
      "Input: Headered .csv text or file.",
      "Output: Paginated landscape A4 .pdf table with shaded header bars.",
    ],
    limitations: [
      "Wide tables with many columns truncate cell text to fit equal-width landscape columns cleanly.",
      "Uses Helvetica WinAnsi text encoding.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-header-footer-stamper": {
    slug: "pdf-header-footer-stamper",
    summary:
      "Stamp custom top header and bottom footer text lines across every page of an existing PDF document simultaneously.",
    whenToUse:
      "Ideal for adding confidentiality notices, docket numbers, or draft labels across an entire report in one pass.",
    steps: [
      "Upload an unencrypted .pdf document.",
      "Type Top Header Text and/or Bottom Footer Text.",
      "Download the stamped PDF.",
    ],
    inputsAndOutputs: [
      "Inputs: .pdf document and header/footer text strings.",
      "Output: PDF with centered or aligned text stamped near the top and bottom margins of every page.",
    ],
    limitations: [
      "Text draws near fixed page margins—verify existing content does not extend into the extreme top/bottom 25 pt margin.",
      "Supports ASCII/WinAnsi characters in Helvetica.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-nup-booklet-imposer": {
    slug: "pdf-nup-booklet-imposer",
    summary:
      "Combine pairs of consecutive PDF pages side-by-side onto landscape sheets (2-up imposition) to cut paper usage in half.",
    whenToUse:
      "Great for printing presentation slide decks, study flashcards, or lecture handouts two pages per sheet.",
    steps: [
      "Upload an unencrypted multi-page .pdf file.",
      "Run 2-up imposition and download the landscape sheet PDF.",
    ],
    inputsAndOutputs: [
      "Input: Multi-page .pdf file.",
      "Output: Landscape PDF containing 2 source pages per sheet (odd last page occupies left half).",
    ],
    limitations: [
      "Pairs pages sequentially (1+2, 3+4) for reading handouts rather than saddle-stitch folded booklet signatures.",
      "Reduces printed font scale proportionally to fit two pages side-by-side.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "pdf-split-even-odd": {
    slug: "pdf-split-even-odd",
    summary:
      "Separate a PDF into two files—odd-numbered pages (1, 3, 5...) and even-numbered pages (2, 4, 6...)—packaged inside one ZIP archive.",
    whenToUse:
      "Handy when reconciling double-sided stacks scanned separately on a single-sided feeder (front batch vs back batch).",
    steps: [
      "Upload an unencrypted multi-page .pdf file.",
      "Run the splitter and download the .zip archive containing odd-pages.pdf and even-pages.pdf.",
    ],
    inputsAndOutputs: [
      "Input: Single .pdf document.",
      "Outputs: Page distribution metrics plus .zip archive with odd and even PDF files.",
    ],
    limitations: [
      "Single-page PDFs yield no even pages, so only odd-pages is populated.",
      "Output PDFs are stored inside an uncompressed standard ZIP archive.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "zip-archive-creator": {
    slug: "zip-archive-creator",
    summary:
      "Bundle one or multiple local files into a standard .zip archive directly inside browser memory with CRC32 checksums.",
    whenToUse:
      "Convenient when packaging multiple exports, assets, or text files into a single download without OS shell commands.",
    steps: [
      "Upload one or more files of any type.",
      "Specify the desired Archive Filename (ending in .zip).",
      "Create and download the packaged ZIP archive.",
    ],
    inputsAndOutputs: [
      "Inputs: Multiple local files and output archive filename.",
      "Output: Standard .zip archive download plus packed file count and total size.",
    ],
    limitations: [
      "Uses standard STORE (method 0, uncompressed) packaging for speed and zero external dependencies—it groups files cleanly without shrinking already-incompressible bytes.",
      "Keep combined file payload comfortably within browser RAM limits.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "zip-archive-inspector": {
    slug: "zip-archive-inspector",
    summary:
      "Read a .zip file's End-of-Central-Directory and file headers locally to list every entry's path, compression method, CRC32 hex, compressed bytes, and original size.",
    whenToUse:
      "Safe way to inspect unknown ZIP attachments or verify bundle contents before extracting archives onto your filesystem.",
    steps: [
      "Upload a .zip file.",
      "Review total entry count, overall compression ratio, and per-entry Central Directory table.",
    ],
    inputsAndOutputs: [
      "Input: Standard .zip archive.",
      "Outputs: Entry metrics and detailed Central Directory table.",
    ],
    limitations: [
      "Inspects metadata headers only without inflating encrypted or multi-disk ZIP64 archives.",
      "Does not execute or decompress archive contents onto disk.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "file-checksum-verifier": {
    slug: "file-checksum-verifier",
    summary:
      "Compute SHA-256, SHA-512, SHA-1, and CRC32 digests for any local file using Web Crypto SubtleCrypto and optionally compare against a known hash.",
    whenToUse:
      "Verify downloaded installers, ISO images, firmware bundles, or signed release tarballs without opening a terminal.",
    steps: [
      "Drop any local file into the uploader.",
      "Optionally paste an Expected Hash (case-insensitive) to verify an exact match.",
      "Review all computed digests and match verdict.",
    ],
    inputsAndOutputs: [
      "Inputs: Local file and optional expected hex hash string.",
      "Outputs: Computed SHA-256, SHA-512, SHA-1, and CRC32 digests plus PASS/MISMATCH check.",
    ],
    limitations: [
      "Reads the uploaded file into an ArrayBuffer for SubtleCrypto hashing, so multi-gigabyte ISOs may exceed browser tab memory.",
      "MD5 is intentionally omitted in favor of modern SHA-2 digests because Web Crypto drops legacy MD5.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "binary-hex-viewer": {
    slug: "binary-hex-viewer",
    summary:
      "Inspect the leading bytes of any binary or text file as a classic 16-byte-per-row hexadecimal and printable ASCII offset dump.",
    whenToUse:
      "Useful for checking BOM headers, binary file signatures, null bytes, or malformed encoding offsets.",
    steps: [
      "Upload any local file.",
      "Set Preview Bytes (up to 4,096 bytes) to control dump length.",
      "Inspect offset addresses, hex octets, and ASCII column.",
    ],
    inputsAndOutputs: [
      "Inputs: Any local file and byte limit (max 4096).",
      "Output: Monospace offset | hex | ASCII dump plus total file byte size.",
    ],
    limitations: [
      "Previews leading header bytes (capped at 4 KB) rather than paging through multi-megabyte offsets.",
      "Read-only inspector; bytes cannot be edited in place.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "file-signature-detector": {
    slug: "file-signature-detector",
    summary:
      "Identify a file's true underlying container format from leading magic bytes (PDF, PNG, JPEG, WebP, GIF, ZIP/OOXML, WAV, GZIP, SQLite, ELF, WASM) regardless of its extension.",
    whenToUse:
      "Critical for spotting misnamed downloads, stripped extensions, or deceptive disguised attachments before opening them.",
    steps: [
      "Upload any local file—even one with an unknown or missing extension.",
      "Review detected magic bytes, signature match, and MIME category.",
    ],
    inputsAndOutputs: [
      "Input: Any local file.",
      "Outputs: Leading hex bytes, detected true format signature, and extension consistency note.",
    ],
    limitations: [
      "ZIP-based containers (DOCX, XLSX, PPTX, APK, JAR) share PK.. (50 4B 03 04) magic bytes and report as ZIP/OOXML family.",
      "Plain-text formats without BOM (CSV, JSON, HTML) have no binary magic number.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "text-snippet-file-saver": {
    slug: "text-snippet-file-saver",
    summary:
      "Save any pasted snippet, config block, or SVG directly as a downloadable .txt, .json, .csv, .md, .svg, .yaml, or .sql file.",
    whenToUse:
      "Convenient when exporting clipboard code or generated snippets directly to disk without opening a text editor.",
    steps: [
      "Enter desired Filename with Extension (e.g., schema.sql or icon.svg).",
      "Paste content into File Contents and download with appropriate MIME type.",
    ],
    inputsAndOutputs: [
      "Inputs: Filename with extension and raw UTF-8 text.",
      "Output: Browser download encoded cleanly as UTF-8 bytes.",
    ],
    limitations: [
      "Saves exact pasted text without validating syntax inside the chosen extension.",
      "Control characters or dangerous path separators in filenames are stripped safely.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "batch-file-size-analyzer": {
    slug: "batch-file-size-analyzer",
    summary:
      "Drop multiple files to audit combined payload weight, largest and smallest file metrics, and aggregate byte share grouped by file extension.",
    whenToUse:
      "Great before bundling web assets, checking email attachment totals, or spotting oversized assets inside a folder.",
    steps: [
      "Select or drag multiple local files into the upload zone.",
      "Inspect total byte footprint, extension breakdown table, and per-file share %.",
    ],
    inputsAndOutputs: [
      "Input: Multiple local files.",
      "Outputs: Aggregate metrics and sorted breakdown tables by extension and file.",
    ],
    limitations: [
      "Analyzes individual selected files rather than recursively traversing folders unless files are dropped directly.",
      "Browser upload memory caps apply per file.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "batch-text-replace-zip": {
    slug: "batch-text-replace-zip",
    summary:
      "Perform literal string find-and-replace across multiple uploaded .txt, .md, .csv, .json, .html, .css, .js, .ts, .xml, or .yaml files and export updated copies in a ZIP.",
    whenToUse:
      "Handy for renaming brand tokens, staging URLs, or template placeholders across a batch of config or markdown files without terminal sed scripts.",
    steps: [
      "Upload one or more plain-text or code files.",
      "Enter literal Find String and Replace With values.",
      "Review per-file replacement counts and download the updated .zip bundle.",
    ],
    inputsAndOutputs: [
      "Inputs: Multiple text files, Find String, and Replace With string.",
      "Outputs: Per-file match count table and updated files packaged in a .zip download.",
    ],
    limitations: [
      "Performs exact case-sensitive literal substring replacement (not regex) and encodes output files as UTF-8.",
      "Original local files on disk remain untouched—updated files reside only in the downloaded ZIP.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "transcript-timestamp-cleaner": {
    slug: "transcript-timestamp-cleaner",
    summary:
      "Strip SRT/VTT cue numbers, timecodes (00:01:12,400 --> ...), inline bracket timestamps, and subtitle tags from transcripts into clean readable paragraphs.",
    whenToUse:
      "Saves minutes of cleanup after downloading YouTube, Zoom, or Whisper caption files before turning talks into blog posts or study notes.",
    steps: [
      "Paste raw SRT, WebVTT, or timestamped meeting transcript text.",
      "Run the cleaner to strip metadata cues and HTML tags.",
      "Copy the flowing prose output.",
    ],
    inputsAndOutputs: [
      "Input: SRT, VTT, or bracket-timestamped transcript text.",
      "Outputs: Clean prose paragraphs plus line-reduction count.",
    ],
    limitations: [
      "Removes cue metadata uniformly—speaker attribution labels are kept unless formatted inside WebVTT <v> tags.",
      "Does not add punctuation where speech-to-text omitted periods.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "vcard-generator": {
    slug: "vcard-generator",
    summary:
      "Create a standard vCard 3.0 (.vcf) digital contact card ready to import into Apple Contacts, Android, Outlook, or Google Contacts.",
    whenToUse:
      "Useful for sharing team contact cards, event speaker vCards, or email-signature download links without third-party CRM trackers.",
    steps: [
      "Fill in Full Name, Organization, Job Title, Email, Phone, and Website.",
      "Preview the escaped vCard 3.0 fields and download the .vcf file.",
    ],
    inputsAndOutputs: [
      "Inputs: Contact text fields.",
      "Output: Validated vCard 3.0 text preview and .vcf file download.",
    ],
    limitations: [
      "Generates single-contact vCard 3.0 text records without embedded contact photos or custom street address subfields.",
      "Newlines and reserved vCard delimiters are escaped cleanly.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "icalendar-ics-generator": {
    slug: "icalendar-ics-generator",
    summary:
      "Generate a standard RFC 5545 .ics calendar invitation file with title, ISO start timestamp, duration, location/meeting URL, and description.",
    whenToUse:
      "Ideal when adding direct Add-to-Calendar downloads onto webinar landing pages, confirmation emails, or static event sites.",
    steps: [
      "Enter Event Title, Start (YYYY-MM-DDTHH:MM), Duration (minutes), Location / Link, and Description.",
      "Generate and download the .ics file for testing in Google, Apple, or Outlook Calendar.",
    ],
    inputsAndOutputs: [
      "Inputs: Event details and start/duration fields.",
      "Outputs: Folded RFC 5545 VCALENDAR text preview and downloadable .ics file.",
    ],
    limitations: [
      "Formats single-occurrence DTSTART/DTEND timestamps in UTC/floating notation rather than complex repeating RRULE schedules or attendee RSVP lists.",
      "Confirm local timezone offset if sharing across regions without trailing Z.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "svg-cleaner-optimizer": {
    slug: "svg-cleaner-optimizer",
    summary:
      "Strip XML prologs, editor comments, Illustrator/Figma/Inkscape metadata blocks, empty groups, and redundant whitespace from raw SVG code.",
    whenToUse:
      "Shrinks exported vector icons cleanly before inlining SVGs into React components or CSS backgrounds.",
    steps: [
      "Upload an .svg file or paste SVG markup into Raw SVG Markup.",
      "Run optimization to inspect byte reduction % and copy or download the cleaned SVG.",
    ],
    inputsAndOutputs: [
      "Input: Raw .svg file or markup text.",
      "Outputs: Original vs cleaned byte metrics, percentage saved, and downloadable cleaned .svg.",
    ],
    limitations: [
      "Performs safe regex/structural cleanup (metadata, comments, whitespace) rather than full floating-point path geometry simplification or curve merging like SVGO.",
      "Inspect optimized output visually if the source SVG depends on editor-namespaced custom attributes.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "data-uri-file-decoder": {
    slug: "data-uri-file-decoder",
    summary:
      "Decode inline Base64 or percent-encoded Data URIs (such as data:image/png;base64,... or data:text/plain,...) into inspected MIME type, byte length, and a downloadable file.",
    whenToUse:
      "Handy when extracting embedded icons from CSS stylesheets, HTML emails, or API debug logs back into ordinary files.",
    steps: [
      "Paste the complete data:... string into Data URI.",
      "Decode locally to inspect detected MIME type, byte count, and download the extracted binary or text file.",
    ],
    inputsAndOutputs: [
      "Input: RFC 2397 Data URI string.",
      "Outputs: MIME type, decoded byte size, text preview (when text), and file download.",
    ],
    limitations: [
      "Malformed Base64 padding or non-data: schemes trigger clear validation errors.",
      "Text previews are shown for UTF-8 text MIME types only; binary payloads download directly.",
    ],
    privacyNote: FILE_PRIVACY,
  },
  "gzip-compress-decompress": {
    slug: "gzip-compress-decompress",
    summary:
      "Compress text or uploaded local files into standard .gz binary streams using the browser's CompressionStream API and measure exact byte savings.",
    whenToUse:
      "Test how well JSON bundles, CSS, or log exports compress under gzip—or generate ready-to-upload .gz static assets locally.",
    steps: [
      "Either upload any local file or paste text into Text to GZIP.",
      "Run compression to measure original size, gzipped size, and savings %.",
      "Download the compressed .gz file.",
    ],
    inputsAndOutputs: [
      "Input: Uploaded file or pasted UTF-8 text.",
      "Outputs: Byte comparison metrics and standard .gz archive download.",
    ],
    limitations: [
      "Requires modern browser CompressionStream('gzip') support.",
      "Already-compressed formats (PNG, JPG, WebP, ZIP, MP4) typically show ~0% or slightly negative savings due to gzip headers.",
    ],
    privacyNote: FILE_PRIVACY,
  },
};
