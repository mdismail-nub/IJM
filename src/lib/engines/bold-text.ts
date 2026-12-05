export type BoldOutputMode =
  "unicode-bold-sans" | "unicode-bold-serif" | "unicode-bold-italic" | "markdown" | "html-strong";

export interface BoldTextResult {
  ok: boolean;
  mode: BoldOutputMode;
  output: string;
  plainText: string;
  characterCount: number;
  transformedCount: number;
  isSemantic: boolean;
  accessibilityNote: string;
  error?: string;
}

function mapCodePointRange(
  char: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
): { mapped: string; changed: boolean } {
  const code = char.charCodeAt(0);
  if (code >= 65 && code <= 90) {
    return {
      mapped: String.fromCodePoint(upperStart + (code - 65)),
      changed: true,
    };
  }
  if (code >= 97 && code <= 122) {
    return {
      mapped: String.fromCodePoint(lowerStart + (code - 97)),
      changed: true,
    };
  }
  if (digitStart !== undefined && code >= 48 && code <= 57) {
    return {
      mapped: String.fromCodePoint(digitStart + (code - 48)),
      changed: true,
    };
  }
  return { mapped: char, changed: false };
}

export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeMarkdownBoldInline(raw: string): string {
  // Keep line structure intact while wrapping each non-empty line cleanly
  return raw
    .split(/\r?\n/)
    .map((line) => {
      if (!line.trim()) return line;
      const escaped = line.replace(/([\\*_`])/g, "\\$1");
      return `**${escaped}**`;
    })
    .join("\n");
}

export function generateBoldText(input: string, mode: BoldOutputMode): BoldTextResult {
  const plainText = input;
  if (!input.trim()) {
    return {
      ok: false,
      mode,
      output: "",
      plainText,
      characterCount: 0,
      transformedCount: 0,
      isSemantic: mode === "markdown" || mode === "html-strong",
      accessibilityNote:
        "Enter some text to generate bold output. Unicode styled letters are visual characters, not semantic bold.",
      error: "Please enter text to format as bold.",
    };
  }

  if (mode === "markdown") {
    const output = escapeMarkdownBoldInline(input);
    return {
      ok: true,
      mode,
      output,
      plainText,
      characterCount: Array.from(input).length,
      transformedCount: Array.from(input.trim()).length,
      isSemantic: true,
      accessibilityNote:
        "Markdown **bold** compiles to semantic <strong> markup for screen readers, search engines, and documentation.",
    };
  }

  if (mode === "html-strong") {
    const escaped = escapeHtmlText(input);
    const lines = escaped.split(/\r?\n/);
    const output = lines.map((line) => (line ? `<strong>${line}</strong>` : "")).join("\n");
    return {
      ok: true,
      mode,
      output,
      plainText,
      characterCount: Array.from(input).length,
      transformedCount: Array.from(input.trim()).length,
      isSemantic: true,
      accessibilityNote:
        "HTML <strong> safely escapes special characters (<, >, &, quotes) and preserves full semantic accessibility.",
    };
  }

  // Unicode Mathematical Bold transforms
  let upperStart = 0x1d5d4; // Mathematical Sans-Serif Bold A
  let lowerStart = 0x1d5ee; // Mathematical Sans-Serif Bold a
  let digitStart: number | undefined = 0x1d7ec; // Mathematical Sans-Serif Bold 0

  if (mode === "unicode-bold-serif") {
    upperStart = 0x1d400; // Mathematical Bold A
    lowerStart = 0x1d41a; // Mathematical Bold a
    digitStart = 0x1d7ce; // Mathematical Bold 0
  } else if (mode === "unicode-bold-italic") {
    upperStart = 0x1d63c; // Mathematical Sans-Serif Bold Italic A
    lowerStart = 0x1d656; // Mathematical Sans-Serif Bold Italic a
    digitStart = undefined; // No mathematical bold-italic digits in Unicode
  }

  let transformedCount = 0;
  const mappedChars: string[] = [];
  for (const ch of Array.from(input)) {
    const { mapped, changed } = mapCodePointRange(ch, upperStart, lowerStart, digitStart);
    mappedChars.push(mapped);
    if (changed) transformedCount++;
  }

  return {
    ok: true,
    mode,
    output: mappedChars.join(""),
    plainText,
    characterCount: Array.from(input).length,
    transformedCount,
    isSemantic: false,
    accessibilityNote:
      "Note: Unicode mathematical bold characters are distinct symbols, not true typographic bold. Some fonts, search boxes, and screen readers may skip or read them character-by-character. Use Markdown or HTML <strong> for accessible web content.",
  };
}

export function generateAllBoldVariants(input: string): Record<BoldOutputMode, BoldTextResult> {
  return {
    "unicode-bold-sans": generateBoldText(input, "unicode-bold-sans"),
    "unicode-bold-serif": generateBoldText(input, "unicode-bold-serif"),
    "unicode-bold-italic": generateBoldText(input, "unicode-bold-italic"),
    markdown: generateBoldText(input, "markdown"),
    "html-strong": generateBoldText(input, "html-strong"),
  };
}
