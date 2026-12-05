import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BusinessToolWorkspace } from "@/components/tools/business-tools-workspace";
import { Release3ToolWorkspace } from "@/components/tools/release3-tools-workspace";
import {
  clearSavedBusinessProfile,
  DEFAULT_BUSINESS_PROFILE,
  loadSavedBusinessProfile,
  saveBusinessProfile,
} from "@/lib/business-tools";
import { generateUuids } from "@/lib/dev-tools";
import {
  inspectFileMagicBytes,
  sanitizeFilename,
  validateDecodedImageDimensions,
  validateFileSignature,
} from "@/lib/file-utils";
import {
  findAndReplaceText,
  generateSecurePassword,
  testRegularExpression,
  validateRegexSafety,
} from "@/lib/release1-tools";
import {
  convertMarkdownToHtml,
  parseMarkdownPreviewBlocks,
  sanitizeMarkdownUrl,
} from "@/lib/release3-tools";
import { applySecurityHeaders } from "@/server";

function makeFakeFile(name: string, bytes: Uint8Array, type = "application/octet-stream"): File {
  return new File([bytes], name, { type });
}

describe("Security Hardening & Input Validation", () => {
  it("sanitizes filenames against path traversal, hidden dotfiles, and excessive lengths", () => {
    expect(sanitizeFilename("../../etc/passwd")).toBe("passwd");
    expect(sanitizeFilename("C:\\Users\\admin\\..\\..\\secret.pdf")).toBe("secret.pdf");
    expect(sanitizeFilename(".env")).toBe("env");
    expect(sanitizeFilename("...hidden...name...txt")).toBe("hidden.name.txt");
    const longName = `${"a".repeat(160)}.png`;
    const truncated = sanitizeFilename(longName);
    expect(truncated.length).toBeLessThanOrEqual(120);
    expect(truncated.endsWith(".png")).toBe(true);
  });

  it("blocks executable binaries, spoofed image/PDF headers, and unsafe SVGs while accepting genuine files", async () => {
    const exeHeader = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]);
    expect(inspectFileMagicBytes(exeHeader)).toBe("executable");
    const spoofedPngFromExe = makeFakeFile("payload.png", exeHeader, "image/png");
    const exeSig = await validateFileSignature(spoofedPngFromExe);
    expect(exeSig.valid).toBe(false);
    expect(exeSig.error).toContain("executable");

    const htmlAsPng = new TextEncoder().encode("<html><script>alert(1)</script></html>");
    const spoofedHtmlPng = makeFakeFile("avatar.png", htmlAsPng, "image/png");
    const htmlSig = await validateFileSignature(spoofedHtmlPng);
    expect(htmlSig.valid).toBe(false);
    expect(htmlSig.error).toContain("PNG");

    const realPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    expect(
      (await validateFileSignature(makeFakeFile("valid.png", realPng, "image/png"))).valid,
    ).toBe(true);

    const realPdf = new TextEncoder().encode("%PDF-1.7\n1 0 obj\n");
    expect(
      (await validateFileSignature(makeFakeFile("doc.pdf", realPdf, "application/pdf"))).valid,
    ).toBe(true);
    const fakePdfSig = await validateFileSignature(
      makeFakeFile("fake.pdf", new TextEncoder().encode("not a pdf"), "application/pdf"),
    );
    expect(fakePdfSig.valid).toBe(false);
    expect(fakePdfSig.error).toContain("PDF");

    const unsafeSvg = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(2)</script></svg>',
    );
    const badSvgSig = await validateFileSignature(
      makeFakeFile("icon.svg", unsafeSvg, "image/svg+xml"),
    );
    expect(badSvgSig.valid).toBe(false);
    expect(badSvgSig.error).toContain("active script");

    const safeSvg = new TextEncoder().encode(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>',
    );
    expect(
      (await validateFileSignature(makeFakeFile("icon.svg", safeSvg, "image/svg+xml"))).valid,
    ).toBe(true);
  });

  it("enforces decoded image dimension and megapixel ceilings", () => {
    expect(validateDecodedImageDimensions(1920, 1080, "photo.png").valid).toBe(true);
    const zeroRes = validateDecodedImageDimensions(0, 100, "broken.png");
    expect(zeroRes.valid).toBe(false);
    expect(zeroRes.error).toContain("invalid");
    const wideRes = validateDecodedImageDimensions(13000, 100, "wide.png");
    expect(wideRes.valid).toBe(false);
    expect(wideRes.error).toContain("12,000");
    const megaRes = validateDecodedImageDimensions(9000, 9000, "huge.png");
    expect(megaRes.valid).toBe(false);
    expect(megaRes.error).toContain("64 MP");
  });

  it("neutralizes XSS payloads, javascript: links, and unsafe data URLs in Markdown output and React preview", () => {
    expect(sanitizeMarkdownUrl("javascript:alert(1)", "link")).toBeNull();
    expect(sanitizeMarkdownUrl("vbscript:msgbox(1)", "link")).toBeNull();
    expect(sanitizeMarkdownUrl("https://example.com/docs?a=1&b=2", "link")).toBe(
      "https://example.com/docs?a=1&b=2",
    );
    expect(sanitizeMarkdownUrl("data:text/html,<script>alert(1)</script>", "image")).toBeNull();
    expect(sanitizeMarkdownUrl("data:image/svg+xml;base64,PHN2Zz4=", "image")).toBeNull();
    expect(sanitizeMarkdownUrl("data:image/png;base64,AAAA", "image")).toBe(
      "data:image/png;base64,AAAA",
    );

    const payload = [
      "## Safe Heading",
      "",
      "<script>window.__pwned = true;</script>",
      '<img src=x onerror="alert(1)">',
      "[Click me](javascript:alert(1))",
      "![Bad](data:text/html,evil)",
      "[Safe Docs](https://example.com)",
    ].join("\n");

    const html = convertMarkdownToHtml(payload);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x");
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('src="data:text/html');
    expect(html).toContain('<span title="Blocked unsafe link">Click me</span>');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');

    const blocks = parseMarkdownPreviewBlocks(payload);
    expect(blocks.length).toBeGreaterThan(0);

    const { container } = render(<Release3ToolWorkspace toolSlug="markdown-editor" />);
    const textarea = container.querySelector("#md-suite-input") as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: payload } });
    const preview = screen.getByTestId("markdown-safe-preview");
    expect(preview.querySelector("script")).toBeNull();
    expect(preview.querySelector("img")).toBeNull();
    const links = Array.from(preview.querySelectorAll("a"));
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("https://example.com");
    expect(links[0]?.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("blocks catastrophic backtracking and oversized regex patterns", () => {
    expect(validateRegexSafety("(a+)+").ok).toBe(false);
    expect(validateRegexSafety("(\\w*)*").ok).toBe(false);
    expect(validateRegexSafety("a".repeat(450)).ok).toBe(false);
    expect(validateRegexSafety("^[a-z0-9_-]+$").ok).toBe(true);

    const testRes = testRegularExpression("(a+)+", "g", "aaaaaaaaaaaaaaaaaaaa!");
    expect(testRes.ok).toBe(false);
    expect(testRes.error).toContain("backtracking");

    const replaceRes = findAndReplaceText("aaaa", "(a+)+", "b", { useRegex: true });
    expect(replaceRes.ok).toBe(false);
  });

  it("generates cryptographic passwords and UUIDs with valid format and strict Web Crypto check", () => {
    const pw = generateSecurePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    });
    expect(pw.ok).toBe(true);
    expect(pw.password).toHaveLength(24);

    const uuids = generateUuids(5);
    expect(uuids.ok).toBe(true);
    expect(uuids.uuids).toHaveLength(5);
    for (const id of uuids.uuids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });

  it("saves and clears business profile localStorage via explicit reset controls", () => {
    clearSavedBusinessProfile();
    expect(loadSavedBusinessProfile()).toEqual(DEFAULT_BUSINESS_PROFILE);

    saveBusinessProfile({
      ...DEFAULT_BUSINESS_PROFILE,
      businessName: "Custom Security Lab LLC",
    });
    expect(loadSavedBusinessProfile().businessName).toBe("Custom Security Lab LLC");

    render(<BusinessToolWorkspace toolSlug="invoice-generator" />);
    const resetBtn = screen.getByRole("button", { name: /Reset Profile/i });
    fireEvent.click(resetBtn);
    expect(loadSavedBusinessProfile()).toEqual(DEFAULT_BUSINESS_PROFILE);
  });

  it("adds baseline HTTP security headers and iframe-compatible CSP on HTML SSR responses", () => {
    const htmlRes = applySecurityHeaders(
      new Response("<!doctype html><html><body>OK</body></html>", {
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
    );
    expect(htmlRes.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(htmlRes.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(htmlRes.headers.get("Permissions-Policy")).toContain("camera=()");
    const csp = htmlRes.headers.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("frame-ancestors 'none'");
    expect(htmlRes.headers.get("X-Frame-Options")).toBeNull();
  });
});
