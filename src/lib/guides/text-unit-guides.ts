import type { ToolGuideMap } from "./types";

const TEXT_PRIVACY =
  "All text transformations run strictly in browser JavaScript without sending pasted drafts, identifiers, or transcripts to IJM servers. Hosted pages load cookie-free Vercel Web Analytics and Google Fonts.";

const UNIT_PRIVACY =
  "Unit conversions and formulas compute locally inside your browser tab; measurements and custom scenarios stay on your device. Hosted pages load cookie-free Vercel Web Analytics and Google Fonts.";

export const TEXT_UNIT_GUIDES: ToolGuideMap = {
  "unicode-text-styler": {
    slug: "unicode-text-styler",
    summary:
      "Map ASCII letters and digits to Unicode Mathematical Alphanumeric Symbols, small caps, circled glyphs, or combining underline/strikethrough characters.",
    whenToUse:
      "Handy for emphasizing section headers or callouts in social posts, release notes, or plain-text bios that lack Markdown or rich formatting.",
    steps: [
      "Paste or type plain ASCII text into the Input Text box.",
      "Choose a target style such as Italic, Sans-Serif Italic, Monospace, Strikethrough, Underline, Small Caps, or Circled.",
      "Review the converted output and copy it into your social composer or plain-text editor.",
    ],
    inputsAndOutputs: [
      "Inputs: Plain text string and Unicode Style selector.",
      "Output: Unicode glyph sequence plus character count comparison.",
    ],
    example: {
      label: "Formatting a release callout in monospace",
      input: "v2.4 Patch",
      output: "𝚟𝟸.𝟺 𝙿𝚊𝚝𝚌𝚑",
    },
    limitations: [
      "Screen readers often announce mathematical Unicode symbols letter-by-letter or skip them, so avoid styling entire paragraphs or critical navigation labels.",
      "Digits and punctuation do not exist in every Unicode alphabet subset and pass through unchanged when unavailable.",
    ],
    privacyNote: TEXT_PRIVACY,
    faqs: [
      {
        question: "Why do combining underline and strikethrough shift spacing in some apps?",
        answer:
          "Combining diacritical marks (U+0332 and U+0336) rely on each font's glyph metrics, which can appear slightly offset across different mobile OS fonts.",
      },
    ],
  },
  "word-inline-diff": {
    slug: "word-inline-diff",
    summary:
      "Compare two text drafts token-by-token to highlight inserted words, removed phrases, and overall Jaccard/sequence similarity percentage.",
    whenToUse:
      "Ideal for reviewing copy edits, contract clause revisions, or essay rewrites where line-based code diffs are too coarse.",
    steps: [
      "Paste the baseline copy into Original Text.",
      "Paste the updated copy into Revised Text.",
      "Run the diff to inspect added [+word+] and deleted [-word-] markers alongside change counts.",
    ],
    inputsAndOutputs: [
      "Inputs: Original Text and Revised Text strings.",
      "Output: Annotated inline diff transcript plus insertion, deletion, and similarity metrics.",
    ],
    limitations: [
      "Word tokenization splits on whitespace boundaries, so minor punctuation edits mark the attached word as changed.",
      "Very long documents (tens of thousands of words) take proportionally longer to compute optimal LCS alignments in a single browser thread.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "word-frequency-analyzer": {
    slug: "word-frequency-analyzer",
    summary:
      "Count recurring single words, two-word bigrams, or three-word trigrams with relative percentage share and downloadable CSV statistics.",
    whenToUse:
      "Useful when checking overused filler phrases in an essay, auditing top topic terms in interview transcripts, or analyzing landing page copy.",
    steps: [
      "Paste your source article or transcript into Source Text.",
      "Select N-gram Phrase Size (1, 2, or 3 words) and toggle common English stopword filtering.",
      "Inspect the ranked frequency table or download the results as a CSV file.",
    ],
    inputsAndOutputs: [
      "Inputs: Source Text, Phrase Size selector, and stopword filter toggle.",
      "Outputs: Total/unique word counts, ranked frequency table, and CSV download.",
    ],
    limitations: [
      "Tokens are lowercased and stripped of surrounding punctuation, so hyphenated compounds may split depending on spacing.",
      "Stopword filtering uses a fixed English list and does not stem plurals or inflected verb tenses.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "readability-checker": {
    slug: "readability-checker",
    summary:
      "Estimate Flesch Reading Ease, Flesch-Kincaid Grade Level, SMOG Index, Automated Readability Index (ARI), and Coleman-Liau scores from prose.",
    whenToUse:
      "Helpful before publishing help documentation, patient guides, or blog articles when targeting clear plain-English reading levels.",
    steps: [
      "Paste at least a few complete sentences into Article or Essay Text.",
      "Run the readability audit to compute sentence, word, and heuristic syllable totals.",
      "Compare the five formula outputs to decide whether shorter sentences or simpler words are needed.",
    ],
    inputsAndOutputs: [
      "Input: Prose passage with standard sentence punctuation (. ! ?).",
      "Output: Metrics for Reading Ease (0–100), US grade-level estimates, average words/sentence, and reading-time estimate.",
    ],
    limitations: [
      "Syllable counting relies on vowel-group heuristics in English rather than a pronunciation dictionary, so irregular loanwords can vary by one syllable.",
      "Short bullet lists without periods skew sentence-length denominators upward.",
    ],
    privacyNote: TEXT_PRIVACY,
    faqs: [
      {
        question: "What Flesch Reading Ease range fits general web readers?",
        answer:
          "Scores between 60 and 70 typically correspond to plain 8th-to-9th-grade English, while 30–50 reflects dense academic or legal writing.",
      },
    ],
  },
  "nato-phonetic-converter": {
    slug: "nato-phonetic-converter",
    summary:
      "Spell alphanumeric codes, license plates, or confirmation strings into standard ICAO/NATO radio words (Alfa through Zulu) and decode phonetic words back.",
    whenToUse:
      "Practical before reading serial numbers, Wi-Fi keys, or booking references over noisy phone or voice calls.",
    steps: [
      "Enter characters or NATO phonetic words into Text or Code.",
      "Pick Encode (Text -> NATO words) or Decode (NATO words -> Text).",
      "Read or copy the phonetic sequence separated cleanly by word or line.",
    ],
    inputsAndOutputs: [
      "Inputs: Text or Code string and Direction selector.",
      "Output: Phonetic spelling breakdown (e.g., A -> Alfa, 9 -> Niner) or decoded character string.",
    ],
    limitations: [
      "Punctuation symbols outside A–Z and 0–9 pass through or are labeled literally without specialized radio prowords.",
      "Decode mode expects standard NATO/ICAO codewords separated by spaces.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "morse-code-translator": {
    slug: "morse-code-translator",
    summary:
      "Translate Latin text and digits into International Morse Code dots and dashes (or decode Morse back to text) with WPM dit/dah timing breakdown.",
    whenToUse:
      "Useful for ham radio study, puzzle verification, signaling lessons, or calculating exact millisecond keying durations at a chosen WPM.",
    steps: [
      "Paste plain text or dot/dash Morse notation into Input.",
      "Select Encode or Decode and set Transmission Speed (WPM).",
      "Copy the translated output along with computed dit duration and total transmission time.",
    ],
    inputsAndOutputs: [
      "Inputs: Text or Morse string, Direction, and WPM timing parameter.",
      "Outputs: Translated symbols, slash-delimited word pauses, and PARIS-standard millisecond timing metrics.",
    ],
    limitations: [
      "Unsupported non-Latin accented characters are skipped unless normalized to ASCII first.",
      "Decode mode expects single spaces between letters and slash (/) or multi-space separators between words.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "caesar-rot13-cipher": {
    slug: "caesar-rot13-cipher",
    summary:
      "Shift A–Z and a–z letters by any offset from 1 to 25 (defaulting to symmetric ROT13) with an optional all-25-shift brute-force table.",
    whenToUse:
      "Great for classroom substitution-cipher exercises, geocaching hints, or hiding spoilers on forums without strong encryption.",
    steps: [
      "Enter ciphertext or plaintext into the Text input.",
      "Set Shift (13 for ROT13) and choose Encrypt or Decrypt.",
      "Inspect both the requested shift output and the 25-row shift table when breaking unknown offsets.",
    ],
    inputsAndOutputs: [
      "Inputs: Text string, integer shift (1–25), and Encrypt/Decrypt action.",
      "Outputs: Shifted text plus optional brute-force shift preview table.",
    ],
    limitations: [
      "Caesar and ROT13 provide zero confidentiality and must never be used to protect passwords, PII, or secrets.",
      "Digits, spaces, and non-ASCII accented characters remain unshifted.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "reverse-text-lines": {
    slug: "reverse-text-lines",
    summary:
      "Flip text by grapheme-safe characters, reverse word order within each line, or invert the top-to-bottom order of lines.",
    whenToUse:
      "Convenient for reversing chronological log files (oldest-first vs newest-first), palindromic checks, or flipping line-item lists.",
    steps: [
      "Paste single-line or multi-line content into Input Text.",
      "Choose Reverse Characters, Reverse Words per Line, or Reverse Line Order.",
      "Copy the transformed output directly.",
    ],
    inputsAndOutputs: [
      "Inputs: Multi-line string and Reverse Mode selector.",
      "Output: Transformed string preserving line breaks in character and word modes.",
    ],
    limitations: [
      "Character reversal uses Array.from codepoints, so complex multi-codepoint ZWJ emoji sequences may still split into base glyphs.",
      "Large log pastes operate synchronously in browser memory.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "line-numberer-prefix-suffix": {
    slug: "line-numberer-prefix-suffix",
    summary:
      "Add custom start numbers with configurable zero-padding, separator strings, and per-line prefixes or suffixes across multi-line blocks.",
    whenToUse:
      "Saves time when turning raw items into SQL insert rows, numbered legal clauses, Markdown checklists, or wrapped CLI arguments.",
    steps: [
      "Paste lines into the Lines input.",
      "Configure line numbering (start index, zero-pad digits, separator, skip blank lines) and optional Prefix / Suffix strings.",
      "Copy the formatted block from the result box.",
    ],
    inputsAndOutputs: [
      "Inputs: Multi-line text, numbering options, Line Prefix, and Line Suffix.",
      "Output: Annotated lines with sequential indices and wrappers.",
    ],
    limitations: [
      "Prefixes and suffixes apply uniformly as literal strings without per-line variable interpolation.",
      "Enabling Skip numbering blank lines still preserves blank lines in the output unless removed beforehand.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "extract-emails-urls-phones": {
    slug: "extract-emails-urls-phones",
    summary:
      "Extract emails, HTTP/HTTPS URLs, phone numbers, IPv4 addresses, or hashtags from unstructured text with optional deduplication.",
    whenToUse:
      "Useful for pulling contact lists out of raw event notes, harvesting URLs from scraped markdown, or extracting IPs from server logs.",
    steps: [
      "Paste unstructured notes, logs, or HTML source into Raw Text.",
      "Select the Entity to Extract (Emails, URLs, Phones, IPv4, or Hashtags) and toggle deduplication.",
      "Review extracted matches and copy them as a clean newline list.",
    ],
    inputsAndOutputs: [
      "Inputs: Raw Text, Entity selector, and Remove duplicates toggle.",
      "Outputs: Extracted entity list plus match count.",
    ],
    limitations: [
      "Pattern matching targets common RFC/US/international formats and may miss heavily obfuscated addresses like name [at] domain.",
      "Phone extraction may capture lookalike numeric serial IDs if formatted with dashes or parentheses.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "invisible-char-cleaner": {
    slug: "invisible-char-cleaner",
    summary:
      "Scan text for hidden zero-width spaces, UTF-8 BOM markers, soft hyphens, non-breaking spaces, and bidi control characters, then strip them cleanly.",
    whenToUse:
      "Essential when pasted JSON, SQL, or code throws unexpected syntax errors caused by invisible U+200B or U+FEFF characters from chat or docs.",
    steps: [
      "Paste suspect text or code into Text to Inspect & Clean.",
      "Decide whether to convert U+00A0 non-breaking spaces to regular ASCII spaces.",
      "Inspect the detected hidden-character inventory and copy the sanitized output.",
    ],
    inputsAndOutputs: [
      "Inputs: Text string and NBSP conversion toggle.",
      "Outputs: Table of detected invisible codepoints with counts, plus sanitized plain text.",
    ],
    limitations: [
      "Stripping bidirectional override characters (U+202A–U+202E, U+2066–U+2069) improves safety against Trojan Source text spoofing but may alter mixed RTL/LTR script rendering.",
      "Standard tabs and newlines are intentionally preserved.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "ascii-table-formatter": {
    slug: "ascii-table-formatter",
    summary:
      "Format CSV, TSV, or pipe-separated tabular data into aligned monospace ASCII (+---+) or Unicode box-drawing (+=== / box chars) tables.",
    whenToUse:
      "Ideal for pasting clean data tables into plain-text emails, code comments, terminal READMEs, or CLI documentation.",
    steps: [
      "Paste CSV, tab-separated, or pipe-delimited rows into CSV / TSV / Pipe Data.",
      "Select Classic ASCII (+---+), Unicode Light Box, or Rounded Box border style.",
      "Copy the fixed-width table into a monospace font block.",
    ],
    inputsAndOutputs: [
      "Inputs: Delimited row lines and Border Style selector.",
      "Output: Monospace padded text table.",
    ],
    limitations: [
      "Display alignment assumes monospace rendering and treats each JavaScript character width as 1 column, so wide CJK/emoji glyphs can offset right borders.",
      "Multi-line quoted CSV cells should be flattened before formatting.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "markdown-table-builder": {
    slug: "markdown-table-builder",
    summary:
      "Convert spreadsheet TSV or CSV pastes into clean GitHub-Flavored Markdown (GFM) pipe tables with selectable Left, Center, or Right alignment.",
    whenToUse:
      "Saves tedious manual pipe-typing when moving financial tables, benchmark metrics, or feature matrices from Sheets/Excel into Markdown docs.",
    steps: [
      "Paste CSV or tab-separated cells with a header row into Spreadsheet / CSV Rows.",
      "Pick column alignment (Left, Center, or Right).",
      "Copy the generated GFM pipe table into GitHub, Notion, or Markdown editors.",
    ],
    inputsAndOutputs: [
      "Inputs: Tab- or comma-delimited rows and alignment option.",
      "Output: GFM table markup with header separator row.",
    ],
    limitations: [
      "Applies one uniform alignment rule across all columns in the separator row; mixed per-column alignment can be edited after pasting.",
      "Escaping literal pipe characters inside cell values is recommended if cells contain | symbols.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "list-to-delimited-formatter": {
    slug: "list-to-delimited-formatter",
    summary:
      "Turn any newline-separated list of IDs, emails, or tags into an SQL IN (...) clause, JSON string array, quoted CSV, or Markdown bullet list.",
    whenToUse:
      "Speeds up ad-hoc database queries and config edits when copying IDs out of spreadsheets or logs.",
    steps: [
      "Paste items (one per line) into Newline List.",
      "Choose Target Format (SQL IN, JSON Array, Quoted CSV, or Markdown Bullets) and toggle deduplication.",
      "Copy the formatted expression directly into your query console or code.",
    ],
    inputsAndOutputs: [
      "Inputs: Newline-delimited list, Target Format, and Deduplicate items toggle.",
      "Outputs: Formatted list text plus processed item count.",
    ],
    limitations: [
      "SQL IN formatting wraps values as single-quoted strings with single-quote escaping, so numeric-only columns may need quotes removed if strict typing applies.",
      "Blank lines are trimmed and omitted from output.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "random-line-shuffler-picker": {
    slug: "random-line-shuffler-picker",
    summary:
      "Randomly permute any list of lines with Web Crypto Fisher-Yates shuffling and optionally pick N unique winners without replacement.",
    whenToUse:
      "Built for fair classroom cold-calling, raffle draws, team pairings, or randomizing quiz question banks.",
    steps: [
      "Paste candidate entries (one per line) into List Items.",
      "Leave Pick N Items at 0 to shuffle the entire list, or enter N to draw N distinct selections.",
      "Run the shuffle and copy the ordered picks.",
    ],
    inputsAndOutputs: [
      "Inputs: Multi-line item list and integer count N.",
      "Outputs: Shuffled sequence or N selected unique lines.",
    ],
    limitations: [
      "Results are non-deterministic by design (driven by crypto.getRandomValues); rerun produces a fresh ordering rather than a replayable seed.",
      "Duplicate input lines remain independent entries unless deduplicated first.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "list-set-operations": {
    slug: "list-set-operations",
    summary:
      "Perform set Intersection, Union, Difference (A minus B or B minus A), and Symmetric Difference between two newline-separated lists.",
    whenToUse:
      "Ideal for finding missing SKUs between inventory exports, comparing subscriber segments, or spotting config keys present in staging only.",
    steps: [
      "Paste items into List A and List B (one item per line).",
      "Choose Intersection, Union, A Only, B Only, or Symmetric Difference, plus case-sensitivity.",
      "Inspect set counts and copy the resulting list.",
    ],
    inputsAndOutputs: [
      "Inputs: Two newline lists, Set Operation selector, and Case-sensitive toggle.",
      "Outputs: Deduplicated result list plus cardinality metrics for A, B, and output.",
    ],
    limitations: [
      "Leading and trailing whitespace on each line is trimmed before comparison.",
      "In case-insensitive mode, the first encountered casing (preferring List A) is retained in output.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "anagram-palindrome-checker": {
    slug: "anagram-palindrome-checker",
    summary:
      "Test whether a single string reads identically forward and backward (palindrome) and whether two phrases share identical letter frequencies (anagram).",
    whenToUse:
      "Handy for wordplay validation, puzzle construction, and quick string normalization checks.",
    steps: [
      "Enter a word or phrase in First Text / Phrase.",
      "Optionally enter a second phrase in Second Text to run an anagram check.",
      "Toggle Ignore spaces & punctuation depending on whether strict character matching is desired.",
    ],
    inputsAndOutputs: [
      "Inputs: One or two text phrases and normalization toggle.",
      "Outputs: Palindrome verdict, reversed comparison, and anagram letter-sorted verification.",
    ],
    limitations: [
      "Comparisons fold letters via lowercase normalization but do not strip accents unless normalized separately.",
      "Empty inputs after stripping punctuation return no valid match.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "unicode-codepoint-inspector": {
    slug: "unicode-codepoint-inspector",
    summary:
      "Break down any string or emoji sequence into U+XXXX Unicode codepoints, UTF-8 hex bytes, and UTF-16 code units.",
    whenToUse:
      "Useful when debugging multi-byte database truncation, surrogate pairs in JavaScript strings, or hidden variation selectors in emoji.",
    steps: [
      "Paste any Unicode characters, accented letters, or emoji into Text or Emoji.",
      "Run the inspector to decode each codepoint individually.",
      "Examine the resulting table showing character, U+ codepoint, UTF-8 bytes, and UTF-16 hex units.",
    ],
    inputsAndOutputs: [
      "Input: Any UTF-8/UTF-16 string.",
      "Outputs: Character-by-character table plus total codepoint count and UTF-8 byte size.",
    ],
    limitations: [
      "Iterates by Unicode scalar codepoint (for...of), so ZWJ emoji clusters appear decomposed into component codepoints.",
      "Output table caps display cleanly for very long pastes to keep browser rendering responsive.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "html-entity-codec": {
    slug: "html-entity-codec",
    summary:
      "Convert reserved HTML symbols (<, >, &, quotes) into named entities or decode named, decimal (&#...;), and hexadecimal (&#x...;) entities back to plain text.",
    whenToUse:
      "Helpful when embedding HTML code examples inside documentation or cleaning entity-encoded RSS/API snippets.",
    steps: [
      "Paste raw markup or entity-encoded text into Input.",
      "Select Encode to HTML Entities or Decode Entities.",
      "Copy the escaped or decoded output.",
    ],
    inputsAndOutputs: [
      "Inputs: Input string and Encode/Decode Mode selector.",
      "Output: Converted string.",
    ],
    limitations: [
      "Named decoding covers standard common HTML entities (&amp;, &lt;, &gt;, &quot;, &#39;, &nbsp;) plus arbitrary numeric decimal/hex character references.",
      "Use framework escaping or a full HTML sanitizer rather than entity encoding alone when rendering untrusted markup attributes.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "smart-quotes-converter": {
    slug: "smart-quotes-converter",
    summary:
      "Convert curly typographic quotes, em/en dashes, and horizontal ellipses into plain ASCII punctuation—or curl straight quotes back for editorial prose.",
    whenToUse:
      "Clean up text copied from word processors before pasting into JSON, CSV, or code—or polish plain-text articles before print layout.",
    steps: [
      "Paste document prose or code comments into Text.",
      "Pick Curly -> Straight ASCII or Straight -> Typographic Curly.",
      "Copy the normalized text.",
    ],
    inputsAndOutputs: [
      "Inputs: Text string and Conversion direction.",
      "Output: Normalized string with straight or curly punctuation.",
    ],
    limitations: [
      "Straight-to-curly apostrophe heuristics cannot distinguish leading contractions (like 'twas) from opening single quotes without context.",
      "Avoid running straight-to-curly mode on source code or JSON.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "text-truncator-social-preview": {
    slug: "text-truncator-social-preview",
    summary:
      "Trim copy cleanly on whole-word boundaries to a target character count while checking fit against X, Meta title, Meta description, and LinkedIn limits.",
    whenToUse:
      "Useful when drafting social announcements, SERP snippets, or notification push messages that must never cut off mid-word.",
    steps: [
      "Paste your draft message into Copy / Post.",
      "Set Max Characters and choose an Ellipsis Suffix (such as ... or horizontal ellipsis).",
      "Inspect the word-safe truncated preview and platform fit table.",
    ],
    inputsAndOutputs: [
      "Inputs: Draft text, numeric Max Characters, and Ellipsis Suffix.",
      "Outputs: Truncated copy plus Pass/Trim status across major social and SEO character limits.",
    ],
    limitations: [
      "Counts UTF-16 string characters rather than platform-specific weighted URL/emoji rules (such as X's t.co link length).",
      "If the first word itself exceeds Max Characters, a hard cut is applied.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "sentence-splitter": {
    slug: "sentence-splitter",
    summary:
      "Segment paragraphs into numbered sentences while protecting common abbreviations (Dr., Mr., e.g., i.e.) and decimal version numbers (v1.2).",
    whenToUse:
      "Great for editing pacing variety, spotting overly long 40-word sentences, or preparing line-by-line narration scripts.",
    steps: [
      "Paste one or more paragraphs into Paragraphs.",
      "Run the splitter to isolate each sentence with its word count.",
      "Inspect average sentence length and longest-sentence alerts.",
    ],
    inputsAndOutputs: [
      "Input: Multi-sentence prose text.",
      "Outputs: Numbered sentence list/table and sentence-length statistics.",
    ],
    limitations: [
      "Rule-based abbreviation protection targets common English abbreviations and decimals, not domain-specific acronyms ending a sentence.",
      "Sentences without terminal punctuation inside bullet lists stay grouped until punctuation or line breaks.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "bulk-identifier-converter": {
    slug: "bulk-identifier-converter",
    summary:
      "Batch-convert lists of variable names, database columns, or headings into camelCase, PascalCase, snake_case, CONSTANT_CASE, or kebab-case.",
    whenToUse:
      "Saves manual refactoring when mapping SQL snake_case columns to TypeScript camelCase DTOs or CSS kebab-case tokens.",
    steps: [
      "Enter one identifier per line into Identifiers.",
      "Pick the Target Convention (camelCase, PascalCase, snake_case, CONSTANT_CASE, or kebab-case).",
      "Copy all converted identifiers line-for-line.",
    ],
    inputsAndOutputs: [
      "Inputs: Multi-line identifier list and Target Convention selector.",
      "Output: Line-aligned converted identifiers.",
    ],
    limitations: [
      "Non-alphanumeric punctuation is treated as a word separator and removed; leading digits are preserved as typed.",
      "Acronyms written all-uppercase without separators (e.g., XMLHTTP) split along transition boundaries only.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "regex-match-extractor": {
    slug: "regex-match-extractor",
    summary:
      "Execute a custom JavaScript RegExp pattern across any text block and extract full matches or a specific capture group with optional deduplication.",
    whenToUse:
      "Handy for pulling structured tokens, error codes, or specific parenthesized groups out of log dumps without writing a one-off script.",
    steps: [
      "Paste source text into Input Text.",
      "Enter a valid RegExp Pattern and choose Capture Group (0 for full match, 1+ for parenthesized groups).",
      "Toggle Unique matches only and export the extracted matches.",
    ],
    inputsAndOutputs: [
      "Inputs: Source text, RegExp Pattern, Capture Group number, and deduplication toggle.",
      "Outputs: Extracted match list plus total match count.",
    ],
    limitations: [
      "Uses browser JavaScript RegExp semantics; lookbehind or Unicode property classes depend on modern browser support.",
      "Catastrophic backtracking patterns on large inputs can freeze the browser tab—test complex quantifiers on small samples first.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "speed-reader-tokenizer": {
    slug: "speed-reader-tokenizer",
    summary:
      "Split prose into Rapid Serial Visual Presentation (RSVP) word frames, compute each word's Optimal Recognition Point (ORP) pivot index, and calculate reading duration at target WPM.",
    whenToUse:
      "Useful for preparing RSVP speed-reading drills or estimating narrated script timing.",
    steps: [
      "Paste your passage into Passage.",
      "Set Target Speed (WPM).",
      "Review frame durations, ORP focus letters, and total estimated playback time.",
    ],
    inputsAndOutputs: [
      "Inputs: Text passage and WPM numeric rate.",
      "Outputs: Total duration estimate and per-token frame table with ORP character indices.",
    ],
    limitations: [
      "Displays tokenized timing schedules rather than playing animated full-screen strobe video.",
      "Punctuation pauses apply lightweight multiplier weights without deep prosody parsing.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "essay-outline-builder": {
    slug: "essay-outline-builder",
    summary:
      "Structure a working title, thesis statement, argument points, and counterargument rebuttal into an organized Markdown essay scaffold.",
    whenToUse:
      "Ideal when moving from brainstormed bullet notes into a balanced five-paragraph or research essay outline.",
    steps: [
      "Fill in Working Title and Thesis Statement.",
      "List your Main Arguments (one per line) and Counterargument & Rebuttal.",
      "Generate and copy the structured Markdown outline into your word processor.",
    ],
    inputsAndOutputs: [
      "Inputs: Title, Thesis, Arguments list, and Counterargument text.",
      "Output: Hierarchical Markdown outline with Intro, Body Paragraphs, Rebuttal, and Conclusion prompts.",
    ],
    limitations: [
      "Generates an organizational scaffold from your own inputs using deterministic templates—no AI copywriting is performed.",
      "Citations and page evidence must be filled into each section manually.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "meeting-notes-action-extractor": {
    slug: "meeting-notes-action-extractor",
    summary:
      "Parse messy meeting transcripts or bullet notes into structured Action Items (TODOs), @owner assignments, Decisions, and Open Questions.",
    whenToUse:
      "Great right after team standups or client calls when turning rough scratchpad notes into a clean follow-up summary.",
    steps: [
      "Paste raw notes containing prefixes like TODO:, Action:, Decision:, ?, or @name mentions.",
      "Run the parser to classify lines into action items, owners, decisions, and open questions.",
      "Copy the formatted Markdown summary into Slack, Notion, or email.",
    ],
    inputsAndOutputs: [
      "Input: Unstructured meeting notes text.",
      "Outputs: Categorized summary table and clean Markdown action checklist.",
    ],
    limitations: [
      "Classification relies on explicit keywords (TODO, Action, Decision, @mention, question marks) rather than semantic NLP.",
      "Unmarked discussion lines stay omitted from the action checklist.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "changelog-generator": {
    slug: "changelog-generator",
    summary:
      "Group commit messages prefixed with feat:, fix:, docs:, perf:, or breaking: into a formatted Keep-a-Changelog Markdown release section.",
    whenToUse:
      "Helpful before cutting a GitHub release or publishing weekly product update notes from git log lines.",
    steps: [
      "Enter Version (e.g., 1.4.0) and Release Date.",
      "Paste commit lines or bullet points under Commits / Changes.",
      "Copy the grouped Added / Fixed / Changed / Breaking Markdown section into CHANGELOG.md.",
    ],
    inputsAndOutputs: [
      "Inputs: Version string, date, and newline commit bullets.",
      "Output: Standard Keep-a-Changelog Markdown block.",
    ],
    limitations: [
      "Recognizes common Conventional Commit prefixes; unrecognized lines fall into a general Changed/Other bucket.",
      "Does not query Git repositories directly—paste git log --oneline output manually.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "readme-markdown-generator": {
    slug: "readme-markdown-generator",
    summary:
      "Generate a clean GitHub README.md skeleton featuring project overview, Shields-style badge markup, installation command, usage block, and license note.",
    whenToUse:
      "Speeds up bootstrapping documentation for new open-source libraries, internal CLIs, or starter templates.",
    steps: [
      "Enter Project Name, One-Line Description, Install Command, Usage Snippet, and License.",
      "Generate the README template.",
      "Copy or download the resulting README.md Markdown.",
    ],
    inputsAndOutputs: [
      "Inputs: Project metadata, install/usage commands, and license label.",
      "Output: Ready-to-edit README.md Markdown document.",
    ],
    limitations: [
      "Generates standard static Markdown sections—project-specific API docs and screenshots must be added afterward.",
      "License badge reflects your entered identifier without validating LICENSE file contents.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "bibtex-ris-converter": {
    slug: "bibtex-ris-converter",
    summary:
      "Parse BibTeX citation entries (@article, @book, @inproceedings) and convert fields cleanly into RIS format or structured CSL-JSON records.",
    whenToUse:
      "Useful when moving bibliographic references between LaTeX (.bib) and reference managers like Zotero, Mendeley, or EndNote.",
    steps: [
      "Paste one or more @entry{...} BibTeX blocks into BibTeX Entry.",
      "Choose RIS or CSL-JSON as the Output Format.",
      "Copy or export the converted citation data.",
    ],
    inputsAndOutputs: [
      "Inputs: BibTeX entry source and Output Format selector.",
      "Output: RIS tagged records or formatted CSL-JSON objects.",
    ],
    limitations: [
      "Targets standard key = {value} or quoted BibTeX fields; custom @string macros and complex LaTeX math escapes may need light manual cleanup.",
      "Author parsing expects standard 'and'-separated names.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "syllable-haiku-counter": {
    slug: "syllable-haiku-counter",
    summary:
      "Estimate per-word and per-line syllable counts and verify whether a three-line poem matches the classic 5-7-5 Haiku pattern.",
    whenToUse: "Fun for creative writing classes, poetry workshops, and quick cadence checks.",
    steps: [
      "Type or paste your three-line poem into Poem or Lines.",
      "Run the checker to inspect syllables per line and per word.",
      "Adjust phrasing if any line deviates from 5, 7, or 5 syllables.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line poem text.",
      "Outputs: Haiku 5-7-5 validation status and per-line syllable breakdown table.",
    ],
    limitations: [
      "Heuristic English syllable counting can miscount silent vowels or irregular loanwords (e.g., 'poem', 'fire') by one beat.",
      "Non-English languages follow different vowel-cluster rules not modeled here.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "remove-diacritics-accents": {
    slug: "remove-diacritics-accents",
    summary:
      "Apply Unicode NFD decomposition and strip combining marks (plus common Latin ligatures like ø or ł) to fold text into clean ASCII.",
    whenToUse:
      "Essential before generating URL slugs, CSV filenames, or legacy ASCII database imports from international names.",
    steps: [
      "Paste accented text (e.g., São Paulo, Łódź, crème brûlée) into Text with Accents.",
      "Run the ASCII fold tool.",
      "Copy the clean unaccented output.",
    ],
    inputsAndOutputs: [
      "Input: UTF-8 string containing diacritics.",
      "Output: ASCII-folded string with combining marks removed.",
    ],
    limitations: [
      "Non-Latin scripts (Cyrillic, Arabic, CJK) are not transliterated phonetically and pass through unchanged.",
      "Linguistic distinctions carried by diacritics are lost permanently in the ASCII copy.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "homoglyph-confusable-detector": {
    slug: "homoglyph-confusable-detector",
    summary:
      "Inspect domains, usernames, or code identifiers for non-ASCII Cyrillic or Greek lookalike characters (such as Cyrillic 'а' vs Latin 'a').",
    whenToUse:
      "Helpful during security reviews, phishing domain checks, or verifying pasted brand domains and handles.",
    steps: [
      "Paste a domain name, URL host, or identifier into Domain or Identifier.",
      "Run the inspection to flag every non-ASCII or mixed-script codepoint.",
      "Review the character table listing exact U+ codepoints and script hints.",
    ],
    inputsAndOutputs: [
      "Input: Domain or identifier string.",
      "Outputs: Clean/Flagged verdict and character-level script inspection table.",
    ],
    limitations: [
      "Flags common Cyrillic/Greek confusable codepoints and non-ASCII glyphs rather than performing full Unicode Consortium UTS #39 confusable skeleton mapping across every script.",
      "Legitimate internationalized domain names (IDNs) intentionally use non-ASCII characters and should be verified contextually.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "fake-test-data-generator": {
    slug: "fake-test-data-generator",
    summary:
      "Generate synthetic user and order fixture rows (IDs, sample names, example domains, dates, amounts) in CSV or JSON format up to 100 rows.",
    whenToUse:
      "Useful for populating UI tables, staging dashboards, CSV import tests, and automated QA fixtures without exposing real customer records.",
    steps: [
      "Specify Rows (1–100) and select CSV or JSON Output Format.",
      "Generate the synthetic dataset.",
      "Copy or download the fixture file directly into your test suite.",
    ],
    inputsAndOutputs: [
      "Inputs: Row count (1–100) and CSV/JSON format toggle.",
      "Outputs: Formatted CSV or JSON fixture array using reserved example domains.",
    ],
    limitations: [
      "Built-in generator produces fixed user/order schemas rather than arbitrary custom column definitions.",
      "Generated emails and identities are fictional placeholder data strictly for testing.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "pii-text-redactor": {
    slug: "pii-text-redactor",
    summary:
      "Scrub email addresses, phone numbers, IPv4 addresses, and card-like digit groups locally with configurable masking toggles.",
    whenToUse:
      "Helpful before sharing bug reports, customer support logs, or LLM troubleshooting snippets externally.",
    steps: [
      "Paste logs or transcripts into Text or Support Log.",
      "Choose which PII classes to mask (emails, phones, IPv4 addresses; card-like digit patterns).",
      "Inspect the redaction count and copy the scrubbed output.",
    ],
    inputsAndOutputs: [
      "Inputs: Raw log text and per-type redaction checkboxes.",
      "Outputs: Masked text replacing matched tokens with [REDACTED_...] tags plus match counts.",
    ],
    limitations: [
      "Regex-based detection can miss free-form personal names, street addresses, or custom internal IDs—always manually review sensitive logs before sharing.",
      "Aggressive phone/card patterns may occasionally mask long tracking numbers or timestamps.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "keyword-density-checker": {
    slug: "keyword-density-checker",
    summary:
      "Measure exact occurrences and percentage share of a target single word or multi-word phrase inside an article draft against typical 0.5%–2.5% guidelines.",
    whenToUse:
      "Useful when checking whether editorial pages repeat a focus phrase naturally without keyword stuffing.",
    steps: [
      "Paste full page copy into Article Copy.",
      "Enter the Target Keyword / Phrase.",
      "Inspect total occurrences, word count, and density percentage.",
    ],
    inputsAndOutputs: [
      "Inputs: Article text and target keyword phrase.",
      "Outputs: Exact phrase match count, total word count, density %, and balance assessment.",
    ],
    limitations: [
      "Counts case-insensitive whole-word phrase matches and does not group synonyms or lemmatized variants.",
      "Search engines evaluate topical relevance holistically; 0.5%–2.5% is an editorial heuristic rather than a ranking rule.",
    ],
    privacyNote: TEXT_PRIVACY,
  },
  "text-prompt-chunker": {
    slug: "text-prompt-chunker",
    summary:
      "Split long articles, transcripts, or documentation files into uniform character chunks with configurable overlap and approximate token counts.",
    whenToUse:
      "Handy when preparing RAG indexing chunks, breaking transcripts into reviewable segments, or staying within strict payload character caps.",
    steps: [
      "Paste your document into Long Text.",
      "Set Chunk Size (characters) and Overlap (characters, strictly less than chunk size).",
      "Inspect chunk boundaries and download or copy the segmented text.",
    ],
    inputsAndOutputs: [
      "Inputs: Long text string, chunk size, and overlap width.",
      "Outputs: Numbered chunk list, approximate char/4 token counts, and copyable block.",
    ],
    limitations: [
      "Token estimates use a ~4 characters/token English approximation rather than a model-specific BPE tokenizer.",
      "Splits cleanly near whitespace where possible, which can produce slight chunk-length variations.",
    ],
    privacyNote: TEXT_PRIVACY,
  },

  // --- UNIT SUITE (20) ---
  "length-distance-converter": {
    slug: "length-distance-converter",
    summary:
      "Convert any length or distance simultaneously across millimeters, centimeters, meters, kilometers, inches, feet, yards, statute miles, and international nautical miles.",
    whenToUse:
      "Useful for architectural specs, shipping dimensions, international travel distances, and engineering drawings mixing metric and imperial units.",
    steps: [
      "Enter the numeric Value and select its source unit.",
      "Adjust Precision Decimals if higher decimal accuracy is needed.",
      "Read every equivalent metric, imperial, and nautical unit in the results table.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric value, source unit selector, and decimal precision.",
      "Output: Full reference table of equivalent length units.",
    ],
    limitations: [
      "Uses standard international definitions (1 inch = 25.4 mm exact, 1 nmi = 1,852 m exact) rather than US Survey Foot variants.",
      "Precision rounding applies to display values.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "weight-mass-converter": {
    slug: "weight-mass-converter",
    summary:
      "Convert mass values across milligrams, grams, kilograms, metric tonnes, avoirdupois ounces, pounds, and UK stone in one view.",
    whenToUse:
      "Helpful for parcel shipping, nutritional labels, luggage allowances, and raw material conversions.",
    steps: [
      "Type the Value and choose the starting unit (e.g., kg, lb, oz).",
      "Choose desired Precision Decimals.",
      "Copy any converted mass value from the table.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric weight/mass, source unit, and decimal precision.",
      "Output: Table showing mg, g, kg, t, oz, lb, and stone.",
    ],
    limitations: [
      "Uses standard avoirdupois ounces/pounds (1 lb = 0.45359237 kg exact), not troy ounces used for precious metals.",
      "Does not account for local gravitational variation when converting mass vs weight force.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "temperature-converter": {
    slug: "temperature-converter",
    summary:
      "Convert temperatures across Celsius (°C), Fahrenheit (°F), Kelvin (K), and Rankine (°R) with absolute-zero checks and reference context.",
    whenToUse:
      "Practical for scientific labs, HVAC sizing, oven conversions, and thermodynamics problem sets.",
    steps: [
      "Enter a Temperature number.",
      "Select the input Scale (°C, °F, K, or °R).",
      "Inspect exact conversions across all four thermodynamic scales.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric temperature and source scale selector.",
      "Outputs: Converted metrics in °C, °F, K, and °R plus freezing/boiling comparison.",
    ],
    limitations: [
      "Temperatures below absolute zero (0 K / -273.15 °C) are flagged as physically unreachable.",
      "Formula assumes standard scale offsets (K = °C + 273.15).",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "area-converter": {
    slug: "area-converter",
    summary:
      "Convert surface and land areas across square meters, square kilometers, hectares, acres, square feet, square yards, and square miles.",
    whenToUse:
      "Ideal when comparing real-estate floor plans, agricultural parcels, or geographic map areas across metric and imperial listings.",
    steps: [
      "Enter the Value and choose its unit (e.g., sq ft, acres, hectares).",
      "Set Precision Decimals.",
      "Review all equivalent land and floor area units simultaneously.",
    ],
    inputsAndOutputs: [
      "Inputs: Area number, From Unit selector, and decimal precision.",
      "Output: Conversion table covering m², km², ha, ac, ft², yd², and mi².",
    ],
    limitations: [
      "Assumes flat planar area; topographic slope corrections are outside scope.",
      "Uses international acre (4,046.8564224 m²).",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "volume-cooking-converter": {
    slug: "volume-cooking-converter",
    summary:
      "Convert liquid and kitchen volumes across milliliters, liters, US cups, metric 250 mL cups, tablespoons, teaspoons, fluid ounces, pints, quarts, and gallons.",
    whenToUse:
      "Helpful when adapting US recipe books to metric kitchen scales or translating beverage container sizes.",
    steps: [
      "Enter the ingredient or container Value.",
      "Select From Unit (notice US Customary vs Metric 250 mL distinctions) and Precision Decimals.",
      "Read equivalent cooking and metric liquid volumes.",
    ],
    inputsAndOutputs: [
      "Inputs: Volume value, source unit, and decimal count.",
      "Output: Simultaneous table across metric and US customary kitchen measures.",
    ],
    limitations: [
      "Measures pure volume only—converting volume to grams requires ingredient-specific density (flour vs water).",
      "Fluid ounces, pints, quarts, and gallons use US liquid definitions rather than UK Imperial gallons.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "speed-velocity-converter": {
    slug: "speed-velocity-converter",
    summary:
      "Convert travel and physics speeds across km/h, mph, m/s, ft/s, aviation/marine knots, and sea-level Mach numbers.",
    whenToUse:
      "Handy for physics kinematics problems, wind speed bulletins, and marine or aviation speed conversions.",
    steps: [
      "Enter a Speed Value and pick the starting unit.",
      "Choose decimal rounding precision.",
      "Compare equivalent velocities including m/s, knots, and Mach.",
    ],
    inputsAndOutputs: [
      "Inputs: Speed number, From Unit, and Precision Decimals.",
      "Output: Velocity matrix across km/h, mph, m/s, ft/s, kn, and Mach.",
    ],
    limitations: [
      "Mach conversion assumes standard ICAO sea-level speed of sound (340.29 m/s at 15 °C); actual Mach varies with altitude and air temperature.",
      "Magnitude only—does not decompose directional velocity vectors.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "data-storage-transfer-converter": {
    slug: "data-storage-transfer-converter",
    summary:
      "Convert file/drive sizes across decimal SI units (KB/MB/GB/TB) and binary IEC units (KiB/MiB/GiB/TiB) while estimating upload or download transfer time from Mbps speed.",
    whenToUse:
      "Explains why a '1 TB' drive reads as ~931 GiB in an OS, and estimates backup or cloud upload durations accurately.",
    steps: [
      "Enter Data Size and pick its exact decimal (GB) or binary (GiB) unit.",
      "Enter your sustained Network Speed (Mbps).",
      "Inspect exact bits/bytes equivalents plus realistic transfer duration.",
    ],
    inputsAndOutputs: [
      "Inputs: Data size, SI/IEC Size Unit, and Network Speed in Mbps.",
      "Outputs: Byte/bit unit conversions and estimated transfer time.",
    ],
    limitations: [
      "Transfer time assumes steady full-rate throughput without TCP/TLS overhead, packet loss, or disk throttling.",
      "Distinguishes 1000-based GB from 1024-based GiB—check which unit your source vendor reports.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "time-duration-converter": {
    slug: "time-duration-converter",
    summary:
      "Convert elapsed durations across milliseconds, seconds, minutes, hours, days, weeks, and Gregorian average years (365.2425 days).",
    whenToUse:
      "Useful for translating SLA uptime windows, cron intervals, video runtimes, or physics time constants.",
    steps: [
      "Enter the numeric duration Value and select From Unit.",
      "Adjust decimal precision.",
      "Inspect equivalent durations from milliseconds up to years.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric duration, source unit, and decimal places.",
      "Output: Full duration breakdown table.",
    ],
    limitations: [
      "Months are omitted from fixed multipliers because calendar months vary from 28 to 31 days.",
      "Year conversion uses the mean Gregorian year (365.2425 days) rather than a 365-day non-leap calendar year.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "energy-power-converter": {
    slug: "energy-power-converter",
    summary:
      "Convert work, heat, and electrical energy values across Joules, kilojoules, thermochemical calories, food kcal, Watt-hours, kilowatt-hours, and BTU.",
    whenToUse:
      "Helpful for chemistry calorimetry, HVAC BTU sizing, battery Wh calculations, and nutrition comparisons.",
    steps: [
      "Enter the Energy Value and select From Unit.",
      "Set Precision Decimals.",
      "Read equivalent thermal and electrical energy totals in the table.",
    ],
    inputsAndOutputs: [
      "Inputs: Energy number, source unit, and decimal count.",
      "Output: Conversion table across J, kJ, cal, kcal, Wh, kWh, and BTU.",
    ],
    limitations: [
      "Converts energy totals only (not power rates like Watts or horsepower) and uses international steam table BTU definitions.",
      "Food 'Calories' correspond to kilocalories (kcal = 4,184 J).",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "pressure-converter": {
    slug: "pressure-converter",
    summary:
      "Convert fluid, tire, vacuum, and atmospheric pressures across Pascals, kilopascals, bar, PSI, standard atmospheres (atm), and mmHg/Torr.",
    whenToUse:
      "Useful for bike/car tire gauges, chemistry gas-law problems, hydraulic schematics, and weather barometer readings.",
    steps: [
      "Enter Pressure Value and choose the source unit.",
      "Pick display precision.",
      "View all equivalent SI, imperial PSI, and barometric pressure units.",
    ],
    inputsAndOutputs: [
      "Inputs: Pressure value, From Unit selector, and decimal precision.",
      "Output: Table showing Pa, kPa, bar, psi, atm, and mmHg/Torr.",
    ],
    limitations: [
      "Converts gauge and absolute numbers equivalently without adding atmospheric offset (psig vs psia)—verify your gauge baseline first.",
      "Uses standard atmosphere = 101,325 Pa.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "angle-converter": {
    slug: "angle-converter",
    summary:
      "Convert angular measurements across degrees, radians, gradians, full turns, arcminutes, and arcseconds cleanly.",
    whenToUse:
      "Handy for trigonometry coding (`Math.sin` expects radians), surveying gradians, CSS rotations, and astronomy coordinates.",
    steps: [
      "Enter an angular Value and select its unit.",
      "Set desired decimal precision.",
      "Inspect degrees, π-linked radians, turns, and arcminutes/arcseconds.",
    ],
    inputsAndOutputs: [
      "Inputs: Angle numeric value, source unit, and decimal count.",
      "Output: Multi-unit angular equivalence table.",
    ],
    limitations: [
      "Outputs raw numeric conversions rather than normalizing angles modulo 360°.",
      "Floating-point decimals approximate irrational multiples of π.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "frequency-wavelength-converter": {
    slug: "frequency-wavelength-converter",
    summary:
      "Convert wave frequencies across Hz, kHz, MHz, and GHz while computing vacuum electromagnetic wavelength (λ = c / f) and oscillation period.",
    whenToUse:
      "Useful for RF antenna sizing, Wi-Fi band comparison (2.4 GHz vs 5 GHz), and physics wave worksheets.",
    steps: [
      "Enter a Frequency number and choose Hz, kHz, MHz, or GHz.",
      "Inspect converted frequencies, oscillation period, and vacuum EM wavelength.",
    ],
    inputsAndOutputs: [
      "Inputs: Frequency value and frequency unit.",
      "Outputs: Period (s/ms/µs/ns), frequency scale equivalents, and vacuum EM wavelength (meters/cm/mm).",
    ],
    limitations: [
      "Wavelength uses the speed of light in vacuum (299,792,458 m/s)—acoustic waves in air or light in glass require velocity factor adjustments.",
      "Does not factor antenna velocity factors or coax dielectric slowing.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "fuel-economy-converter": {
    slug: "fuel-economy-converter",
    summary:
      "Convert vehicle fuel consumption bidirectionally across US MPG, UK Imperial MPG, kilometers per liter (km/L), and liters per 100 km (L/100km).",
    whenToUse:
      "Helpful when comparing European vs North American car specs or calculating trip fuel budgets abroad.",
    steps: [
      "Enter your Efficiency Value.",
      "Select the Input Scale (US MPG, UK MPG, km/L, or L/100km).",
      "Inspect all four converted efficiency ratings.",
    ],
    inputsAndOutputs: [
      "Inputs: Efficiency numeric value and Input Scale selector.",
      "Outputs: Metrics for US MPG, UK MPG, km/L, and L/100km.",
    ],
    limitations: [
      "Note the inverse relationship: lower L/100km equals higher MPG; zero values cannot be inverted.",
      "Applies solely to liquid fuel volume efficiency, not EV kWh/100km MPGe metrics.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "css-units-converter": {
    slug: "css-units-converter",
    summary:
      "Translate pixel values into CSS rem, em, pt, vw, and vh units (or convert backwards) given explicit root font size and viewport dimensions.",
    whenToUse:
      "Essential when porting fixed Figma pixel specs into accessible rem typography and responsive layout tokens.",
    steps: [
      "Enter Value and choose From Unit (px, rem, em, pt, vw, vh).",
      "Set Root / Parent Font Size (default 16 px) plus Viewport Width and Height.",
      "Copy the computed CSS units.",
    ],
    inputsAndOutputs: [
      "Inputs: Source value/unit, base font size (px), and viewport width/height (px).",
      "Output: Table showing exact px, rem, em, pt, vw, and vh equivalents.",
    ],
    limitations: [
      "Assumes 1pt = 1/72 inch at CSS 96 DPI (4/3 px) and assumes em matches the provided parent font size without deep DOM inheritance.",
      "Static snapshot based on your entered viewport width rather than dynamic clamp() bounds.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "screen-ppi-aspect-calculator": {
    slug: "screen-ppi-aspect-calculator",
    summary:
      "Calculate screen pixel density (PPI), dot pitch (mm), total megapixels, physical panel width/height, and reduced aspect ratio from resolution and diagonal inches.",
    whenToUse:
      'Great for comparing monitor sharpness (e.g., 27" 4K vs 27" 1440p) or checking Retina viewing density before buying hardware.',
    steps: [
      "Enter Horizontal Pixels, Vertical Pixels, and physical Diagonal Size (inches).",
      "Run the calculation to inspect PPI, dot pitch, physical dimensions, and aspect ratio.",
    ],
    inputsAndOutputs: [
      "Inputs: Horizontal px, Vertical px, and Diagonal inches.",
      "Outputs: PPI density, dot pitch, total megapixels, physical width/height, and reduced aspect ratio.",
    ],
    limitations: [
      "Assumes square pixels; non-square subpixel arrangements (Pentile OLED) affect perceived sharpness beyond raw PPI.",
      "Diagonal size uses advertised manufacturer inches, which occasionally round half-inches.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "aspect-ratio-scaler": {
    slug: "aspect-ratio-scaler",
    summary:
      "Compute proportional scaled height (plus simplified ratio, 16:9/4:3 comparison, and scale factor) when resizing video frames, images, or embeds to a target width.",
    whenToUse:
      "Handy before exporting social video resolutions, responsive iframe containers, or print posters without distortion.",
    steps: [
      "Enter Original Width and Original Height.",
      "Enter your desired New Target Width.",
      "Read the exact proportional New Height, rounded integer pixel height, and simplified aspect ratio.",
    ],
    inputsAndOutputs: [
      "Inputs: Original width, original height, and target width.",
      "Outputs: Scaled height, aspect ratio (GCD-reduced), scale %, and common resolution preset comparisons.",
    ],
    limitations: [
      "Always scales proportionally from New Target Width; fractional pixel dimensions may introduce 1px rounding differences in video codecs requiring even pixel dimensions.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "shoe-size-converter": {
    slug: "shoe-size-converter",
    summary:
      "Convert measured foot length in centimeters (Mondopoint) into approximate adult US Men, US Women, UK, and EU footwear sizes.",
    whenToUse:
      "Useful when ordering footwear internationally from brands listing only EU or Mondopoint cm sizing charts.",
    steps: [
      "Measure heel-to-toe length in centimeters and enter Foot Length (cm).",
      "Review estimated US Men, US Women, UK, and EU size equivalents.",
    ],
    inputsAndOutputs: [
      "Input: Foot Length in centimeters.",
      "Output: Comparative adult shoe size estimates across US M, US W, UK, EU, and inches.",
    ],
    limitations: [
      "Footwear lasts, toe-box width, and brand sizing vary noticeably across manufacturers—always double-check brand-specific charts before purchasing.",
      "Calibrated for adult sizes rather than toddler/youth scales.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "recipe-scaler-bakers-pct": {
    slug: "recipe-scaler-bakers-pct",
    summary:
      "Scale recipe ingredient lines proportionally from original yield to target servings and compute baker's percentage relative to total flour weight.",
    whenToUse:
      "Perfect for doubling bread dough batches, halving cake recipes, or verifying hydration % in sourdough formulas.",
    steps: [
      "Enter ingredients one per line as Name: amount unit (e.g., Bread Flour: 500 g).",
      "Set Original Yield / Servings and Target Yield / Servings.",
      "Review scaled weights and baker's percentage relative to any ingredient labeled flour.",
    ],
    inputsAndOutputs: [
      "Inputs: Ingredient lines plus original and target serving counts.",
      "Outputs: Scale multiplier, scaled ingredient table, and baker's % when flour is present.",
    ],
    limitations: [
      "Baker's percentage assumes consistent weight units (grams/kg) between flour and water/salt; mixing cups and grams yields misleading hydration ratios.",
      "Leavening, bake times, and pan temperatures do not scale purely linearly with batch size.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "running-pace-split-calculator": {
    slug: "running-pace-split-calculator",
    summary:
      "Compute min/km and min/mile running paces, average speed, and Riegel race-time predictions for 5K, 10K, Half Marathon, and Marathon distances.",
    whenToUse:
      "Great for planning target marathon pacing bands or estimating finish times from a recent 5K or 10K time trial.",
    steps: [
      "Enter completed Distance (km) and Total Finish Time (minutes).",
      "Inspect exact per-km and per-mile split pace alongside Riegel-adjusted race predictions.",
    ],
    inputsAndOutputs: [
      "Inputs: Distance in kilometers and time in minutes.",
      "Outputs: Pace metrics (min/km, min/mi, km/h) and distance prediction table.",
    ],
    limitations: [
      "Predictions apply Pete Riegel's standard 1.06 fatigue exponent, which assumes comparable training volume, flat terrain, and moderate weather.",
      "Short sprint distances under 1 km extrapolate poorly to marathon endurance.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
  "timezone-meeting-planner": {
    slug: "timezone-meeting-planner",
    summary:
      "Convert a reference ISO timestamp into major global IANA timezones (UTC, New York, London, Berlin, Dubai, Kolkata, Tokyo, Sydney) and flag local business-hour fit.",
    whenToUse:
      "Quick way to sanity-check webinar schedules, launch announcements, or cross-continental interviews without manual DST math.",
    steps: [
      "Enter an ISO-formatted Local Reference Time (e.g., 2026-05-15T14:00Z or local ISO timestamp).",
      "Inspect formatted local date/time and 09:00–17:00 business-hour indicators across eight global hubs.",
    ],
    inputsAndOutputs: [
      "Input: ISO date/time string.",
      "Output: Multi-city timezone table rendered with browser Intl.DateTimeFormat rules.",
    ],
    limitations: [
      "Relies on your browser's IANA timezone database for daylight saving transitions; ambiguous strings without Z or offset resolve in your device's local zone.",
      "Covers eight fixed reference hubs rather than arbitrary custom city pickers.",
    ],
    privacyNote: UNIT_PRIVACY,
  },
};
