import type { ToolGuideMap } from "./types";

const DATA_PRIVACY =
  "CSV, JSON, YAML, XML, and tabular datasets are parsed and transformed inside browser memory—no rows, schemas, or archive files leave your device. Hosted deployments load cookie-free analytics and Google Fonts.";

export const DATA_EXTRA_GUIDES: ToolGuideMap = {
  "csv-filter-rows": {
    slug: "csv-filter-rows",
    summary:
      "Filter CSV rows locally using column-level Equals, Contains, Greater Than (>), Less Than (<), or Not Empty rules and export matching rows as CSV.",
    whenToUse:
      "Useful when isolating high-value invoices, active accounts, or non-blank records from a spreadsheet export before sharing.",
    steps: [
      "Paste CSV text with a header row into CSV Input.",
      "Specify the target Column Name, choose a Condition operator, and enter Match Value.",
      "Inspect the filtered preview table and download the resulting CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV text, header name, operator condition, and comparison value.",
      "Outputs: Filtered row count metrics, table preview, and downloadable CSV file.",
    ],
    limitations: [
      "Numeric comparisons (>, <) parse finite numbers and ignore rows whose cell fails numeric conversion.",
      "Supports single-condition filtering per pass; chain exports for multi-column AND/OR queries.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-sort-columns": {
    slug: "csv-sort-columns",
    summary:
      "Sort CSV rows ascending or descending by any column with automatic numeric-vs-lexicographic comparison.",
    whenToUse:
      "Quickly rank revenue exports, sort transaction dates, or alphabetize contact lists without opening desktop spreadsheet software.",
    steps: [
      "Paste headered CSV data into CSV Input.",
      "Enter Sort By Column and pick Ascending or Descending order.",
      "Review the sorted preview and export the clean CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV content, Sort By Column name, and Direction selector.",
      "Outputs: Sorted table preview and downloadable CSV file.",
    ],
    limitations: [
      "Dates formatted inconsistently (e.g., MM/DD/YYYY mixed with text) sort alphabetically unless standardized to ISO YYYY-MM-DD first.",
      "Sorts on a single primary column per run.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-group-pivot-aggregator": {
    slug: "csv-group-pivot-aggregator",
    summary:
      "Aggregate CSV rows by any grouping column to compute row Count, Sum, Average, Min, and Max across a numeric metric column.",
    whenToUse:
      "Handy for quick category rollups—like total sales per region or average ticket cost per department—straight from a raw CSV export.",
    steps: [
      "Paste CSV data into CSV Input.",
      "Enter the Group By Column and the Numeric Value Column.",
      "Inspect aggregated totals per group and download the summary CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV text, grouping column header, and numeric metric column header.",
      "Outputs: Grouped pivot summary table (Count, Sum, Avg, Min, Max) plus CSV download.",
    ],
    limitations: [
      "Non-numeric values in the metric column (like currency symbols with extra text) are skipped or coerced after basic stripping.",
      "Produces a flat one-level Group-By rollup rather than a 2D cross-tab matrix.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-transpose": {
    slug: "csv-transpose",
    summary:
      "Flip CSV rows into columns and columns into rows so wide multi-metric tables become tall vertical records or vice versa.",
    whenToUse:
      "Helpful when financial statements list months across columns that need to be stacked vertically for database imports.",
    steps: [
      "Paste rectangular CSV rows into CSV Input.",
      "Run the transpose tool to rotate matrix coordinates (row i, col j -> row j, col i).",
      "Inspect the flipped table and download the transposed CSV.",
    ],
    inputsAndOutputs: [
      "Input: Standard comma-delimited CSV data.",
      "Outputs: Transposed preview table and downloadable CSV.",
    ],
    limitations: [
      "Jagged rows with fewer columns pad missing cells with empty strings during transposition.",
      "Very wide matrices exceeding a few thousand columns consume notable memory when serialized.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-merge-join": {
    slug: "csv-merge-join",
    summary:
      "Combine two CSV datasets on a shared key column using either Left Join (retain all Left rows) or Inner Join (matching keys only).",
    whenToUse:
      "Saves VLOOKUP formula wrangling when enriching a customer list with order totals or product prices from a second CSV export.",
    steps: [
      "Paste base rows into Left CSV and lookup rows into Right CSV.",
      "Enter the shared Join Key Column name and select Left Join or Inner Join.",
      "Inspect joined columns and export the merged CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: Left CSV, Right CSV, Join Key Column name, and Join Type.",
      "Outputs: Combined CSV preview and downloadable merged CSV file.",
    ],
    limitations: [
      "If Right CSV contains duplicate key rows, matching selects the indexed lookup entry rather than expanding Cartesian cross-products.",
      "Key matching trims surrounding whitespace and requires matching header spelling.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-schema-validator": {
    slug: "csv-schema-validator",
    summary:
      "Audit a CSV file for inconsistent column counts per row, duplicate headers, empty header names, and blank-cell density across columns.",
    whenToUse:
      "Run this structural sanity check before feeding CSV exports into strict database loaders, ETL scripts, or billing imports.",
    steps: [
      "Paste raw CSV contents into CSV Input.",
      "Execute validation to scan every row against the header column count.",
      "Review flagged row numbers, missing headers, and per-column completeness stats.",
    ],
    inputsAndOutputs: [
      "Input: Raw CSV text.",
      "Outputs: Pass/Warning status, mismatched-row list, and column emptiness table.",
    ],
    limitations: [
      "Validates structural tabular integrity and basic type inference rather than enforcing a custom JSON Schema contract.",
      "Assumes RFC 4180 comma delimiters and double-quote escaping.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-to-sql-insert": {
    slug: "csv-to-sql-insert",
    summary:
      "Generate CREATE TABLE column DDL (with inferred numeric/text types) and properly escaped SQL INSERT INTO statements from CSV rows.",
    whenToUse:
      "Convenient for seeding local PostgreSQL, SQLite, or MySQL dev tables quickly from spreadsheet mock data.",
    steps: [
      "Paste CSV rows with headers into CSV Data.",
      "Specify your SQL Table Name (sanitized to valid identifier characters).",
      "Copy or download the generated SQL script.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV data and target SQL table identifier.",
      "Output: SQL script containing CREATE TABLE IF NOT EXISTS plus batched INSERT statements.",
    ],
    limitations: [
      "Type inference samples row values and defaults mixed or ambiguous columns to TEXT/VARCHAR—review column types before production migrations.",
      "Does not add PRIMARY KEY, foreign-key, or index constraints automatically.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-to-html-table": {
    slug: "csv-to-html-table",
    summary:
      'Convert CSV data into clean, HTML-escaped <table> markup complete with <thead>, <tbody>, and <th scope="col"> semantics.',
    whenToUse:
      "Ideal when embedding static data tables into static HTML pages, emails, or documentation sites cleanly.",
    steps: [
      "Paste CSV content into CSV Input.",
      "Run the converter to escape cell text and build semantic table markup.",
      "Copy the HTML snippet directly into your template.",
    ],
    inputsAndOutputs: [
      "Input: CSV rows with header line.",
      'Output: Escaped HTML <table> markup with <th scope="col"> headers.',
    ],
    limitations: [
      "Produces unstyled semantic HTML structure so your site's own stylesheet governs borders and spacing.",
      "Cell values are escaped safely as text rather than preserving embedded HTML tags.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-column-profiler": {
    slug: "csv-column-profiler",
    summary:
      "Profile every column in a CSV dataset to see inferred data type, populated count, null/blank count, distinct values, and numeric min/max/mean.",
    whenToUse:
      "Essential first step during exploratory data checks to spot unexpected nulls, high cardinality, or outlier values.",
    steps: [
      "Paste CSV rows into CSV Input.",
      "Run the profiler to scan all rows and columns.",
      "Inspect per-column completeness and numeric range statistics in the output table.",
    ],
    inputsAndOutputs: [
      "Input: CSV content with headers.",
      "Output: Column summary table showing Type, Non-Empty, Empty, Unique, Min, and Max.",
    ],
    limitations: [
      "Large multi-megabyte CSV pastes are bounded by single-tab JavaScript memory.",
      "Date columns are profiled as strings unless formatted strictly as numbers.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-column-find-replace": {
    slug: "csv-column-find-replace",
    summary:
      "Run find-and-replace substitutions scoped strictly to a single named CSV column so adjacent columns stay untouched.",
    whenToUse:
      "Safer than global text replace when normalizing status codes or category names inside one spreadsheet column without corrupting descriptions elsewhere.",
    steps: [
      "Paste CSV data into CSV Input.",
      "Enter Target Column header, exact Find text, and Replace With string.",
      "Preview updated cells and download the modified CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV data, column header, search text, and replacement value.",
      "Outputs: Updated CSV table, change count, and CSV download.",
    ],
    limitations: [
      "Matches literal substrings rather than full regex capture patterns.",
      "Blank Target Column input stops execution to prevent accidental full-file edits.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "csv-split-by-column": {
    slug: "csv-split-by-column",
    summary:
      "Partition a CSV table by distinct values in a selected column (such as Country or Department) and inspect per-group row breakdowns.",
    whenToUse:
      "Helpful before exporting regional sheets or auditing how many rows belong to each tenant, year, or category.",
    steps: [
      "Paste headered CSV data into CSV Input.",
      "Enter the Partition Column name.",
      "Review group sizes and preview the split CSV segments.",
    ],
    inputsAndOutputs: [
      "Inputs: CSV dataset and Partition Column header.",
      "Outputs: Group breakdown table and partitioned CSV text blocks.",
    ],
    limitations: [
      "Blank partition values group together under an '(empty)' bucket.",
      "Displays summarized partitions in output for quick inspection and copy.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-yaml-converter": {
    slug: "json-yaml-converter",
    summary:
      "Convert JSON objects and arrays into clean 2-space indented YAML, or parse standard YAML manifests back into formatted JSON.",
    whenToUse:
      "Useful when translating Kubernetes, GitHub Actions, or OpenAPI configs between YAML and JSON tools.",
    steps: [
      "Paste JSON or YAML text into Input.",
      "Select Direction (JSON -> YAML or YAML -> JSON).",
      "Validate and copy the converted output.",
    ],
    inputsAndOutputs: [
      "Inputs: JSON/YAML text and conversion direction.",
      "Output: Converted YAML or formatted 2-space JSON.",
    ],
    limitations: [
      "YAML parsing covers standard mappings, sequences, scalars, and comments—advanced YAML anchors/aliases (*ref) or custom tags (!secret) are unsupported.",
      "Comments inside YAML are stripped when converting to JSON since JSON has no comment syntax.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-toml-converter": {
    slug: "json-toml-converter",
    summary:
      "Translate JSON structures into TOML sections and key-value pairs, or convert simple TOML configuration files into JSON.",
    whenToUse:
      "Handy when editing Cargo.toml, pyproject.toml, Hugo, or Wrangler configs alongside JSON schemas.",
    steps: [
      "Paste JSON or TOML config into Input.",
      "Pick JSON -> TOML or TOML -> JSON.",
      "Copy the resulting config syntax.",
    ],
    inputsAndOutputs: [
      "Inputs: Configuration text and conversion direction.",
      "Output: Serialized TOML or JSON payload.",
    ],
    limitations: [
      "Built-in TOML parser handles standard sections [table], strings, numbers, booleans, and single-line arrays; complex inline tables or multi-line literal strings may need adjustment.",
      "Top-level JSON must be an object (not a bare array) when converting to TOML.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-xml-converter": {
    slug: "json-xml-converter",
    summary:
      "Convert JSON payloads into well-formed XML tags or parse XML documents into structured JSON trees using the browser DOMParser.",
    whenToUse:
      "Practical when integrating legacy SOAP/RSS XML responses with modern JSON REST tooling.",
    steps: [
      "Paste JSON or XML markup into Input.",
      "Choose JSON -> XML or XML -> JSON.",
      "Copy the converted document.",
    ],
    inputsAndOutputs: [
      "Inputs: JSON or XML payload and Direction selector.",
      "Output: Indented XML or JSON representation.",
    ],
    limitations: [
      "XML attributes and mixed text/element children do not map 1:1 with plain JSON objects without convention prefixes.",
      "Invalid XML syntax triggers a parsererror notice before output.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "yaml-validator-formatter": {
    slug: "yaml-validator-formatter",
    summary:
      "Check YAML indentation consistency, parse key/list structures to catch syntax errors, and normalize indentation cleanly.",
    whenToUse:
      "Run a quick sanity check on CI workflows or Docker Compose snippets before pushing commits.",
    steps: [
      "Paste YAML text into YAML Input.",
      "Run validation to check tab indentation mistakes and parse errors.",
      "Copy normalized 2-space YAML or inspect parsed structure.",
    ],
    inputsAndOutputs: [
      "Input: YAML document string.",
      "Outputs: Validation status, structural counts, and clean formatted YAML.",
    ],
    limitations: [
      "Tab characters inside indentation are rejected per YAML spec; convert tabs to spaces before editing.",
      "Does not validate against external schemas like Kubernetes CRD specifications.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "xml-formatter-validator": {
    slug: "xml-formatter-validator",
    summary:
      "Parse XML strings through strict browser XML validation to verify matching tags and either pretty-print with indentation or minify whitespace.",
    whenToUse:
      "Helpful for inspecting unreadable single-line SOAP payloads, SVG markup, or sitemap XML files.",
    steps: [
      "Paste XML text into XML Input.",
      "Check Minify output if compact single-line XML is desired instead of 2-space indentation.",
      "Inspect validation status and copy formatted XML.",
    ],
    inputsAndOutputs: [
      "Inputs: XML string and Minify toggle.",
      "Outputs: Well-formed status check plus formatted or minified XML text.",
    ],
    limitations: [
      "Rejects unescaped ampersands (&) and unclosed tags immediately via DOMParser strict XML mode.",
      "Does not resolve external DTD entities.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "jsonpath-query-evaluator": {
    slug: "jsonpath-query-evaluator",
    summary:
      "Query nested JSON payloads using dot-notation and bracket expressions (e.g., $.store.books[0].title or $.items[*].price) locally.",
    whenToUse:
      "Ideal when extracting specific nested fields from large API responses without reading hundreds of lines manually.",
    steps: [
      "Paste a JSON payload into JSON Document.",
      "Enter a path such as $.data.users[*].email into Path Expression.",
      "Inspect matched values and match count.",
    ],
    inputsAndOutputs: [
      "Inputs: Valid JSON string and dot/wildcard path expression.",
      "Output: JSON-formatted array or value matching the query expression.",
    ],
    limitations: [
      "Supports standard root ($), property keys, array indices [0], and wildcards [*]; complex script filter predicates (?(@.price < 10)) or recursive descent (..) are limited.",
      "Returns undefined/empty matches cleanly without modifying source JSON.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-structural-diff": {
    slug: "json-structural-diff",
    summary:
      "Compare two JSON objects structurally key-by-key to list Added, Removed, and Changed paths regardless of key ordering or formatting.",
    whenToUse:
      "Far cleaner than plain-text diffs when comparing API responses across staging and production environments.",
    steps: [
      "Paste baseline JSON into JSON A (Base) and updated JSON into JSON B (New).",
      "Run the structural diff.",
      "Inspect the exact path table showing Added, Removed, and Modified values.",
    ],
    inputsAndOutputs: [
      "Inputs: Two valid JSON strings (A and B).",
      "Outputs: Change count summary metrics and path-level diff table.",
    ],
    limitations: [
      "Arrays are compared by positional index rather than semantic item matching, so inserting an element at index 0 marks subsequent indices as changed.",
      "Both inputs must parse as valid JSON.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-flatten-unflatten": {
    slug: "json-flatten-unflatten",
    summary:
      "Collapse deeply nested JSON objects into flat dot.notation key-value maps, or reconstruct nested JSON objects from flattened dot-paths.",
    whenToUse:
      "Useful when prepping i18n translation dictionaries, exporting nested API records to CSV, or inspecting deep config overrides.",
    steps: [
      "Paste nested or flat JSON into JSON Input.",
      "Select Flatten to dot.notation or Unflatten to nested object.",
      "Copy the transformed JSON result.",
    ],
    inputsAndOutputs: [
      "Inputs: JSON string and Flatten/Unflatten mode selector.",
      "Output: Transformed JSON object formatted cleanly.",
    ],
    limitations: [
      "Keys that naturally contain literal dots (.) cannot round-trip unambiguously through dot-notation flattening.",
      "Numeric segments unflatten into objects or arrays based on key conventions.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-key-sorter": {
    slug: "json-key-sorter",
    summary:
      "Recursively sort all object keys alphabetically (A–Z or Z–A) inside any JSON payload while keeping array element order intact.",
    whenToUse:
      "Great for normalizing i18n locale files, package manifests, or API snapshots so Git diffs highlight real changes instead of key shuffling.",
    steps: [
      "Paste any valid JSON payload into JSON Input.",
      "Toggle Sort descending (Z->A) if reverse order is desired.",
      "Copy the deterministically sorted JSON output.",
    ],
    inputsAndOutputs: [
      "Inputs: Valid JSON string and ascending/descending sort toggle.",
      "Output: Deterministically key-sorted JSON formatted at 2-space indent.",
    ],
    limitations: [
      "Array item positions are preserved intentionally because array ordering is semantically significant in JSON.",
      "JSON object keys remain UTF-16 lexicographic sorted.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-schema-generator": {
    slug: "json-schema-generator",
    summary:
      "Infer a Draft-07 JSON Schema complete with type definitions, nested properties, array item shapes, and required key lists from sample JSON.",
    whenToUse:
      "Speeds up API contract documentation and Ajv request validation setup when starting from a live payload example.",
    steps: [
      "Paste representative JSON into Sample JSON.",
      "Generate the Draft-07 JSON Schema.",
      "Copy and refine optional format, enum, or min/max constraints.",
    ],
    inputsAndOutputs: [
      "Input: Sample JSON object or array.",
      "Output: Valid Draft-07 JSON Schema document.",
    ],
    limitations: [
      "A single sample cannot detect nullable or optional properties automatically—review required[] arrays when fields vary across requests.",
      "Empty arrays default to untyped items until populated with a sample element.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-to-typescript": {
    slug: "json-to-typescript",
    summary:
      "Generate clean nested TypeScript interface declarations directly from any sample JSON response payload.",
    whenToUse:
      "Saves boilerplate typing when consuming third-party REST/GraphQL JSON endpoints inside TypeScript apps.",
    steps: [
      "Paste sample API JSON into JSON Payload.",
      "Set Root Interface Name (e.g., ApiResponse).",
      "Copy the generated TypeScript interfaces into your types file.",
    ],
    inputsAndOutputs: [
      "Inputs: Valid JSON payload and Root Interface Name.",
      "Output: Nested TypeScript export interface definitions.",
    ],
    limitations: [
      "Infers types strictly from the single pasted sample—fields absent or null in one example need manual optional (?) or union (| null) refinements.",
      "Tuple arrays with mixed element types collapse into union arrays.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "json-to-zod-schema": {
    slug: "json-to-zod-schema",
    summary:
      "Infer runnable Zod validation schema code (z.object, z.array, z.string, z.number, z.boolean) directly from sample JSON.",
    whenToUse:
      "Great when wiring runtime API validation in Next.js, TanStack Start, Express, or tRPC handlers without typing schemas from scratch.",
    steps: [
      "Paste a sample JSON object into Sample JSON.",
      "Enter a Schema Variable Name (such as userSchema).",
      "Copy the generated Zod schema code and attach custom refinements like .email() or .optional().",
    ],
    inputsAndOutputs: [
      "Inputs: Sample JSON and schema variable identifier.",
      "Output: TypeScript Zod schema expression plus z.infer helper.",
    ],
    limitations: [
      "Infers primitive Zod types rather than string formats like UUID or ISO dates automatically.",
      "Optional/nullable fields must be marked manually where sample values omit variants.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "ndjson-jsonl-converter": {
    slug: "ndjson-jsonl-converter",
    summary:
      "Convert standard JSON arrays into newline-delimited JSON (NDJSON / JSONL) or merge multi-line JSONL logs back into a single JSON array.",
    whenToUse:
      "Useful when preparing batch datasets for OpenAI fine-tuning, BigQuery, Elasticsearch bulk APIs, or streaming log parsers.",
    steps: [
      "Paste either a JSON array [...] or line-delimited JSON objects.",
      "Choose Direction (JSON Array -> NDJSON/JSONL or NDJSON/JSONL -> JSON Array).",
      "Copy or download the converted payload.",
    ],
    inputsAndOutputs: [
      "Inputs: JSON array or NDJSON text and direction selector.",
      "Outputs: Converted NDJSON lines or formatted JSON array plus record count.",
    ],
    limitations: [
      "Every non-empty line in NDJSON -> JSON Array mode must contain one complete valid JSON value.",
      "JSON Array -> NDJSON requires the root input value to be an array.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "env-to-json-yaml": {
    slug: "env-to-json-yaml",
    summary:
      "Parse .env KEY=VALUE files (ignoring comments and unquoting values) into JSON or YAML, or flatten a JSON key-value object back into .env lines.",
    whenToUse:
      "Helpful when migrating environment variables from local .env files into Docker Compose, Kubernetes ConfigMaps, or cloud secret managers.",
    steps: [
      "Paste .env lines or a flat JSON object into Input.",
      "Select .env -> JSON, .env -> YAML, or JSON -> .env.",
      "Copy the output locally without pasting secrets onto online conversion servers.",
    ],
    inputsAndOutputs: [
      "Inputs: .env text or flat JSON object and conversion mode.",
      "Output: Converted JSON, YAML, or KEY=VALUE .env lines.",
    ],
    limitations: [
      "Does not evaluate shell command substitutions or ${VAR} variable interpolation.",
      "Never store production credentials in version control after exporting.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "ini-to-json": {
    slug: "ini-to-json",
    summary:
      "Convert classic INI configuration files ([section] headers, comments, and key=value pairs) into structured JSON objects.",
    whenToUse:
      "Handy when reading PHP php.ini, Python setup.cfg, systemd, or legacy Windows configuration files inside JavaScript apps.",
    steps: [
      "Paste INI configuration text into INI Content.",
      "Run conversion to map sections and keys cleanly to nested JSON.",
      "Copy the parsed JSON output.",
    ],
    inputsAndOutputs: [
      "Input: Standard INI file content.",
      "Output: Formatted JSON grouping keys under section names.",
    ],
    limitations: [
      "Supports single-line key=value entries and ;/# comments; duplicate keys overwrite earlier entries under the same section.",
      "Values are coerced lightly for booleans/numbers where unambiguous.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "querystring-json-converter": {
    slug: "querystring-json-converter",
    summary:
      "Decode full URLs or ?key=value query strings into JSON objects, or serialize JSON parameters cleanly with URLSearchParams encoding.",
    whenToUse:
      "Great for inspecting complex analytics, OAuth redirect URLs, or search filter state objects during debugging.",
    steps: [
      "Paste a full URL, query string, or JSON object into Input.",
      "Choose Query String -> JSON or JSON -> Query String.",
      "Copy the decoded parameter map or encoded query string.",
    ],
    inputsAndOutputs: [
      "Inputs: URL/query string or JSON object plus conversion direction.",
      "Output: Formatted parameter JSON or ?-prefixed URL-encoded query string.",
    ],
    limitations: [
      "Repeated keys (such as ?tag=a&tag=b) are grouped into arrays when decoded, while nested JSON objects flatten via stringification.",
      "Uses standard UTF-8 percent-encoding rules.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "har-network-analyzer": {
    slug: "har-network-analyzer",
    summary:
      "Analyze HTTP Archive (.har) files locally to inspect total requests, payload transfer size, status code breakdown, slowest requests, and top domains.",
    whenToUse:
      "Essential when debugging slow third-party scripts or oversized image downloads from Chrome/Firefox DevTools HAR exports—without uploading session cookies.",
    steps: [
      "Upload a .har file or paste HAR JSON into HAR JSON Content.",
      "Run the analyzer inside browser memory.",
      "Inspect status distribution, largest assets, and slowest endpoints in the summary tables.",
    ],
    inputsAndOutputs: [
      "Input: .har / .json HTTP Archive export.",
      "Outputs: Metrics (total requests, transfer bytes, errors) and top slowest/largest entry table.",
    ],
    limitations: [
      "HAR files often embed session cookies and Authorization headers—kept strictly local here, though you should redact them before sharing.",
      "Large multi-hundred-MB HAR exports are limited by browser JSON.parse memory.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "geojson-validator-bbox": {
    slug: "geojson-validator-bbox",
    summary:
      "Validate RFC 7946 GeoJSON objects (Feature, FeatureCollection, Point, Polygon, etc.), count features and vertices, and compute exact [minLon, minLat, maxLon, maxLat] bounding boxes.",
    whenToUse:
      "Helpful before importing map boundaries into Leaflet, Mapbox, PostGIS, or vector tile pipelines.",
    steps: [
      "Paste GeoJSON into the GeoJSON input box.",
      "Run validation to check geometry types, coordinate ranges, and bounding box.",
      "Copy the computed bbox array or review geometry counts.",
    ],
    inputsAndOutputs: [
      "Input: GeoJSON JSON payload.",
      "Outputs: Validation check, feature/geometry type breakdown, and [minX, minY, maxX, maxY] bounding box.",
    ],
    limitations: [
      "Validates GeoJSON structure and coordinate bounds (-180..180, -90..90) rather than checking polygon self-intersection topology.",
      "Does not render interactive tiles on a live basemap.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "ics-to-csv": {
    slug: "ics-to-csv",
    summary:
      "Parse iCalendar (.ics) VEVENT blocks locally into tabular CSV rows containing summary, start/end timestamps, location, and description.",
    whenToUse:
      "Ideal when exporting calendar schedules from Apple Calendar, Outlook, or Google Calendar into Excel or Google Sheets for time tracking.",
    steps: [
      "Upload an .ics file or paste iCalendar content.",
      "Run the parser to unfold folded lines and extract VEVENT fields.",
      "Inspect the preview table and download the clean CSV.",
    ],
    inputsAndOutputs: [
      "Input: .ics file or raw VCALENDAR text.",
      "Outputs: Event preview table and downloadable CSV export.",
    ],
    limitations: [
      "Extracts literal DTSTART/DTEND properties; complex recurring RRULE series appear as their base event rather than expanded future occurrences.",
      "Does not query live calendar APIs.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "vcard-to-csv": {
    slug: "vcard-to-csv",
    summary:
      "Extract contacts from multi-entry .vcf vCard address book exports into a clean CSV spreadsheet with Name, Email, Phone, Organization, and Title columns.",
    whenToUse:
      "Saves tedious re-typing when migrating phone contacts out of iCloud or Android exports into a CRM or mailing sheet.",
    steps: [
      "Upload a .vcf file or paste raw BEGIN:VCARD records.",
      "Parse all cards locally.",
      "Preview the extracted contact table and download the CSV.",
    ],
    inputsAndOutputs: [
      "Input: .vcf file or vCard text.",
      "Outputs: Contact table preview and downloadable CSV file.",
    ],
    limitations: [
      "Captures primary FN, EMAIL, TEL, ORG, and TITLE properties; embedded BASE64 contact photos are omitted cleanly from CSV.",
      "Quoted-printable encodings from legacy vCard 2.1 exports may retain raw escapes.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "hex-binary-text-converter": {
    slug: "hex-binary-text-converter",
    summary:
      "Convert UTF-8 strings into space-separated hexadecimal bytes and 8-bit binary octets, or decode hex/binary sequences back into readable UTF-8 text.",
    whenToUse:
      "Useful for inspecting raw UTF-8 byte encoding, debugging serial/UART ASCII packets, or teaching binary encoding.",
    steps: [
      "Enter text, hex bytes (e.g., 48 69), or 8-bit binary groups into Input.",
      "Choose UTF-8 Text -> Hex & Binary, Hex Bytes -> UTF-8 Text, or Binary Bits -> UTF-8 Text.",
      "Copy the byte/text output.",
    ],
    inputsAndOutputs: [
      "Inputs: Input string and Conversion mode selector.",
      "Outputs: Hexadecimal, 8-bit binary, or decoded UTF-8 string plus byte count.",
    ],
    limitations: [
      "Invalid byte sequences during hex/binary decoding fail with a clear validation message or replacement glyph.",
      "Hex decoder expects even-length nibble pairs after stripping spaces.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "roman-numeral-converter": {
    slug: "roman-numeral-converter",
    summary:
      "Convert Arabic integers (1 to 3,999) into standard subtractive Roman numerals or validate and decode Roman numerals back to decimal.",
    whenToUse:
      "Handy for book chapter numbering, copyright year formatting, clock faces, and historical date checks.",
    steps: [
      "Enter either an integer (1–3999) or a Roman numeral (e.g., MCMXCIV).",
      "Run conversion to detect direction automatically and verify canonical subtractive syntax.",
    ],
    inputsAndOutputs: [
      "Input: Decimal integer (1–3999) or Roman numeral string.",
      "Output: Converted numeral plus strict canonical validation check.",
    ],
    limitations: [
      "Standard classical Roman notation supports values from 1 (I) through 3,999 (MMMCMXCIX) without overline vinculum multipliers.",
      "Non-canonical inputs like IIII trigger a validation warning.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "number-base-converter": {
    slug: "number-base-converter",
    summary:
      "Convert integers accurately across arbitrary radices from Base 2 to Base 36 using BigInt precision alongside Binary, Octal, Decimal, and Hex cards.",
    whenToUse:
      "Essential for low-level systems work, custom Base36 short IDs, or checking large integer conversions without 53-bit float precision loss.",
    steps: [
      "Enter your Integer Value (signed or unsigned).",
      "Set Input Base (2–36) and Custom Target Base (2–36).",
      "Inspect Binary, Octal, Decimal, Hex, and custom-base outputs simultaneously.",
    ],
    inputsAndOutputs: [
      "Inputs: Integer value string, source radix (2–36), and target radix (2–36).",
      "Outputs: Exact BigInt conversions across standard programmer bases and custom target base.",
    ],
    limitations: [
      "Supports whole integers only—fractional radix points (e.g., 10.25) are not converted.",
      "Alphabet uses 0–9 and A–Z case-insensitively up to Base 36.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "ieee754-float-inspector": {
    slug: "ieee754-float-inspector",
    summary:
      "Decompose any JavaScript number into its IEEE-754 single-precision (32-bit) and double-precision (64-bit) Sign bit, Exponent, Mantissa, and hex representation.",
    whenToUse:
      "Demystifies binary floating-point rounding quirks (like 0.1 + 0.2) and helps embedded developers inspect raw float32 memory layouts.",
    steps: [
      "Enter any decimal value, Infinity, or -0 into Decimal Number.",
      "Inspect bit-field diagrams, biased/unbiased exponents, fraction bits, and big-endian hex bytes.",
    ],
    inputsAndOutputs: [
      "Input: Decimal floating-point value.",
      "Outputs: Sign, Exponent, and Mantissa bit breakdowns for both float32 and float64.",
    ],
    limitations: [
      "Parses standard JavaScript float64 literals first, so decimals exceeding double precision already round before 32-bit inspection.",
      "Subnormal numbers and NaN payloads follow IEEE-754 standard bit layouts.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "ascii-table-lookup": {
    slug: "ascii-table-lookup",
    summary:
      "Search the complete 7-bit ASCII table (codes 0–127) by character, hex code, decimal number, or control-character name (NUL, LF, CR, ESC, DEL).",
    whenToUse:
      "Quick reference when debugging serial protocols, control sequences, or keyboard scan/key codes.",
    steps: [
      "Type a character (e.g., @), decimal code (e.g., 10), hex value (0x1B), or control label into the filter.",
      "Browse matching Decimal, Hex, Octal, Binary, and Description columns.",
    ],
    inputsAndOutputs: [
      "Input: Optional search query string.",
      "Output: Filterable ASCII reference table covering 0–127.",
    ],
    limitations: [
      "Covers strict 7-bit ASCII (0–127) only; extended Unicode codepoints belong in the Unicode Codepoint Inspector.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "mime-type-lookup": {
    slug: "mime-type-lookup",
    summary:
      "Look up standard Content-Type MIME headers for common file extensions (.webp, .woff2, .parquet, .wasm, .pdf, .json) or reverse-search by MIME string.",
    whenToUse:
      "Handy when configuring S3 object metadata, Nginx/Cloudflare headers, or file-upload allowlists.",
    steps: [
      "Type an extension (like svg or csv) or MIME keyword (like font or application).",
      "Review standard MIME strings and category descriptions.",
    ],
    inputsAndOutputs: [
      "Input: Extension or MIME substring filter.",
      "Output: Reference table of extensions, canonical MIME types, and file roles.",
    ],
    limitations: [
      "Includes curated common web/media/document IANA MIME types rather than every niche vendor subtype.",
      "Remember that HTTP Content-Type declarations never replace server-side magic-byte inspection.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "iso-country-currency-lookup": {
    slug: "iso-country-currency-lookup",
    summary:
      "Search ISO 3166-1 Alpha-2 and Alpha-3 country codes alongside ISO 4217 currency codes, symbols, and international dialing prefixes.",
    whenToUse:
      "Saves lookup tabs when populating payment gateway country fields, tax tables, or shipping integration mappings.",
    steps: [
      "Enter a country name, 2-letter code (US, DE, JP), 3-letter code, or currency code (EUR, INR).",
      "Inspect matching ISO-2, ISO-3, Currency, and Dial Prefix columns.",
    ],
    inputsAndOutputs: [
      "Input: Country or code filter string.",
      "Output: Filtered ISO reference table.",
    ],
    limitations: [
      "Covers widely traded sovereign countries and primary currencies rather than historical or sub-national codes.",
      "Verify currency decimal minor units separately with your payment processor.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "matrix-calculator": {
    slug: "matrix-calculator",
    summary:
      "Compute determinant, transpose, matrix inverse (when invertible), matrix multiplication (A x B), and matrix addition (A + B) for small numeric matrices.",
    whenToUse:
      "Useful for linear algebra homework checks, 2D/3D transform debugging, and Markov transition checks.",
    steps: [
      "Enter Matrix A rows with space- or comma-separated numbers.",
      "Choose Determinant/Inverse/Transpose, Multiply (A x B), or Add (A + B) and fill Matrix B if required.",
      "Inspect exact determinant, dimensions, and formatted result matrix.",
    ],
    inputsAndOutputs: [
      "Inputs: Matrix A text, optional Matrix B text, and Operation mode.",
      "Outputs: Computed determinant, trace, and resulting matrix tables.",
    ],
    limitations: [
      "Determinant and inverse operations require square matrices; singular matrices (det = 0) accurately report no inverse.",
      "Intended for small to medium educational/engineering matrices rather than huge sparse arrays.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "descriptive-statistics-calculator": {
    slug: "descriptive-statistics-calculator",
    summary:
      "Compute count, sum, mean, median, mode, sample and population standard deviation, quartiles (Q1/Q3), IQR, and 1.5xIQR outlier flags from a numeric series.",
    whenToUse:
      "Great for lab experiment datasets, grading distributions, or latency percentile sanity checks.",
    steps: [
      "Paste numbers separated by commas, spaces, or newlines.",
      "Run the calculation to inspect central tendency, dispersion, and flagged Tukey outliers.",
    ],
    inputsAndOutputs: [
      "Input: List of numeric values.",
      "Outputs: Metrics cards for Mean, Median, Std Dev (Sample & Pop), IQR, Min/Max, and outlier values.",
    ],
    limitations: [
      "Distinguishes sample standard deviation (n - 1 Bessel correction) from population standard deviation (n)—select the right metric for your dataset.",
      "Multimodal ties display all equally frequent modes up to display cap.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "linear-regression-correlation": {
    slug: "linear-regression-correlation",
    summary:
      "Fit ordinary least squares (OLS) simple linear regression (y = mx + b) and compute Pearson correlation r, coefficient of determination R², and residual summary.",
    whenToUse:
      "Ideal for chemistry calibration curves, ad-spend vs revenue fits, and introductory statistics labs.",
    steps: [
      "Enter paired x, y coordinates one pair per line.",
      "Run the fit to obtain slope m, y-intercept b, r, and R².",
      "Review predicted y-hat values and residuals in the diagnostic table.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line x, y data points (at least 2 distinct points).",
      "Outputs: Regression equation, Pearson r, R², standard error, and point-by-point residual table.",
    ],
    limitations: [
      "Linear OLS fits straight lines only and is sensitive to high-leverage outliers.",
      "All points sharing identical x-values have undefined slope and trigger a clear error.",
    ],
    privacyNote: DATA_PRIVACY,
  },
  "probability-distribution-calculator": {
    slug: "probability-distribution-calculator",
    summary:
      "Evaluate exact PMF/PDF probabilities and cumulative tail areas (CDF) for Normal, Binomial, and Poisson statistical distributions.",
    whenToUse:
      "Useful for quality control defects (Poisson), coin/conversion counts (Binomial), and standardized Z-distribution questions (Normal).",
    steps: [
      "Select Normal, Binomial, or Poisson distribution.",
      "Enter distribution parameters (mean/sd, n/p, or lambda) and Target Value (x or k).",
      "Inspect exact density/PMF, P(X <= target), and upper-tail P(X > target).",
    ],
    inputsAndOutputs: [
      "Inputs: Distribution type, distribution parameters, and target value.",
      "Outputs: PDF/PMF, cumulative lower-tail, and upper-tail probabilities.",
    ],
    limitations: [
      "Normal CDF uses high-accuracy numerical error-function (erf) approximation; extreme tails beyond ±8 standard deviations saturate near 0 or 1.",
      "Binomial and Poisson target k must be non-negative integers.",
    ],
    privacyNote: DATA_PRIVACY,
  },
};
