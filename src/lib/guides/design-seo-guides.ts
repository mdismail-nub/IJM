import type { ToolGuideMap } from "./types";

const DESIGN_SEO_PRIVACY =
  "Color palettes, CSS rules, SVG vectors, barcodes, and SEO metadata snippets generate strictly inside browser memory—nothing is uploaded to IJM servers. Hosted deployments load cookie-free analytics and Google Fonts.";

export const DESIGN_SEO_GUIDES: ToolGuideMap = {
  "harmonious-color-palette": {
    slug: "harmonious-color-palette",
    summary:
      "Generate complementary, analogous, triadic, split-complementary, and tetradic HSL/OKLCH-informed CSS color palettes from any seed hex color.",
    whenToUse:
      "Explore balanced accent and secondary colors quickly when establishing a fresh UI or illustration color system.",
    steps: [
      "Pick or enter a Seed Color hex value and choose a Harmony Rule.",
      "Inspect generated swatch hex codes, HSL coordinates, and copy the ready-to-use CSS custom properties.",
    ],
    inputsAndOutputs: [
      "Inputs: Seed hex color and harmony geometry selector.",
      "Outputs: SVG color swatch strip, hex/HSL table, and CSS `:root` variables.",
    ],
    limitations: [
      "Pure hue-wheel harmonies still require manual WCAG contrast checks against text surfaces—pair with WCAG Contrast Shade Fixer before shipping.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "tailwind-shade-scale-50-950": {
    slug: "tailwind-shade-scale-50-950",
    summary:
      "Synthesize a smooth 11-step (`50` through `950`) design-system color ramp using perceptual OKLCH lightness and chroma scaling from a single `500` base hex color.",
    whenToUse:
      "Great for turning one client brand hex into complete hover, border, badge, and dark-mode Tailwind CSS v4 `@theme` color variables.",
    steps: [
      "Enter a Token Name (e.g., `brand`) and Base Color (`500`).",
      "Inspect all 11 swatches and copy the generated Tailwind v4 `@theme` or `:root` CSS variables.",
    ],
    inputsAndOutputs: [
      "Inputs: Token prefix name and base `#RRGGBB` hex color.",
      "Outputs: Visual 50–950 ramp preview and copyable CSS variable block.",
    ],
    limitations: [
      "Extreme neon or yellow base hues clip slightly when projected back into sRGB gamut at lightest/darkest stops.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "wcag-contrast-shade-fixer": {
    slug: "wcag-contrast-shade-fixer",
    summary:
      "Compute WCAG 2.1 relative luminance contrast ratios between foreground and background hex colors and suggest the closest hue-preserving accessible AA (4.5:1) or AAA (7.0:1) foreground shade.",
    whenToUse:
      "Fix failing accessibility audit tokens immediately without abandoning your brand's hue character.",
    steps: [
      "Enter Text / Foreground hex, Background hex, and Target Ratio (AA 4.5:1 or AAA 7.0:1).",
      "Inspect current pass/fail badges and copy the nearest accessible adjusted foreground hex.",
    ],
    inputsAndOutputs: [
      "Inputs: Foreground hex, background hex, and WCAG target ratio.",
      "Outputs: Exact contrast ratio (`X.XX:1`), AA/AAA/Large-text badges, and suggested accessible hex.",
    ],
    limitations: [
      "Follows WCAG 2.1 sRGB relative luminance math; ignores semi-transparent alpha compositing unless flattened first.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "colorblind-vision-simulator": {
    slug: "colorblind-vision-simulator",
    summary:
      "Simulate how a hex color is perceived under Protanopia, Deuteranopia, Tritanopia, and Achromatopsia color-vision deficiencies using Brettel/Vienot LMS matrices.",
    whenToUse:
      "Check status colors (like red error vs green success badges) to ensure meaning never relies solely on red/green hue separation.",
    steps: [
      "Enter any Input Color hex value.",
      "Inspect simulated hex/RGB outputs and preview swatches across all four vision profiles.",
    ],
    inputsAndOutputs: [
      "Input: Base `#RRGGBB` hex color.",
      "Outputs: Visual simulation swatches and converted hex values per deficiency model.",
    ],
    limitations: [
      "Simulates isolated hex swatches using standard dichromacy transforms—real human color perception varies across display calibration and severity.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "oklch-hex-rgb-hsl-converter": {
    slug: "oklch-hex-rgb-hsl-converter",
    summary:
      "Convert bidirectionally between CSS Color Level 4 perceptual `oklch(L C H)` values and standard sRGB `HEX`, `rgb()`, and `hsl()` formats.",
    whenToUse:
      "Essential when authoring modern Tailwind v4 or CSS Color 4 palettes with uniform perceived lightness across hues.",
    steps: [
      "Enter an sRGB Color hex—or supply Override with OKLCH (L C H) space-separated numbers.",
      "Copy exact `oklch()`, `#HEX`, `rgb()`, and `hsl()` CSS rules.",
    ],
    inputsAndOutputs: [
      "Inputs: sRGB hex color or explicit `L C H` OKLCH triplet.",
      "Outputs: Synchronized CSS color strings across all four color spaces.",
    ],
    limitations: [
      "High-chroma OKLCH colors outside the sRGB gamut clamp channel components into `0–255` when converting back to `#RRGGBB` hex.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "cmyk-rgb-print-converter": {
    slug: "cmyk-rgb-print-converter",
    summary:
      "Convert between screen HEX/RGB colors and CMYK print ink percentages while checking Total Ink Coverage (TAC %) warnings for offset/digital press jobs.",
    whenToUse:
      "Quick pre-press sanity check when converting web brand colors into CMYK print specs for brochures or packaging.",
    steps: [
      "Select Direction (`RGB -> CMYK` or `CMYK -> RGB`) and enter either HEX or `C, M, Y, K %`.",
      "Inspect converted percentages and total ink sum against common ~300% print limits.",
    ],
    inputsAndOutputs: [
      "Inputs: Conversion direction plus hex color or four CMYK percentages.",
      "Outputs: Converted RGB/CMYK values and total ink coverage readout.",
    ],
    limitations: [
      "Uses uncalibrated mathematical sRGB <-> CMYK conversion without device ICC profiles (such as US Web Coated SWOP v2)—always request a physical proof for strict Pantone/offset matches.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "color-mixer-blender": {
    slug: "color-mixer-blender",
    summary:
      "Interpolate two hex colors cleanly into 3–12 even stepped swatches using perceptual OKLCH and sRGB gradients alongside copyable CSS tokens.",
    whenToUse:
      "Create smooth heatmap ramps, chart series palettes, or muted hover border blends without muddy gray midpoints.",
    steps: [
      "Pick Start Color, End Color, and Total Swatches (3–12).",
      "Inspect the stepped gradient SVG preview and copy the generated hex list.",
    ],
    inputsAndOutputs: [
      "Inputs: Two hex endpoints and step count.",
      "Outputs: Visual step swatches, hex table, and CSS variables.",
    ],
    limitations: [
      "Interpolates shortest-path hue cleanly; near-achromatic grays may shift slightly depending on seed hue angles.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-linear-radial-gradient": {
    slug: "css-linear-radial-gradient",
    summary:
      "Build multi-stop CSS `linear-gradient`, `radial-gradient`, or `conic-gradient` declarations with live SVG preview and ready-to-copy CSS.",
    whenToUse:
      "Prototype hero card backdrops, CTA hover washes, or subtle border gradients rapidly.",
    steps: [
      "Choose Gradient Type, Angle (deg), and three color stops.",
      "Preview the gradient live and copy the `background:` CSS declaration.",
    ],
    inputsAndOutputs: [
      "Inputs: Gradient mode, angle, and three hex color stops.",
      "Outputs: Live SVG gradient card and copyable CSS rule.",
    ],
    limitations: [
      "Fixed 3-stop builder; add intermediate percentage stops directly in CSS after copying if multi-point banding control is needed.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-box-shadow-generator": {
    slug: "css-box-shadow-generator",
    summary:
      "Craft single or smooth multi-layered CSS `box-shadow` elevation rules (1–3 stacked layers) with offset, blur, spread, opacity, and inset toggle.",
    whenToUse:
      "Replace harsh single-layer drop shadows with subtle, natural multi-layered card elevations.",
    steps: [
      "Adjust Horizontal/Vertical Offsets, Blur Radius, Spread, Opacity, Elevation Layers (1–3), and Inset toggle.",
      "Copy the generated CSS `box-shadow:` rule.",
    ],
    inputsAndOutputs: [
      "Inputs: Numeric shadow geometry controls and layer count.",
      "Output: Ready CSS `box-shadow` rule plus visual elevation summary.",
    ],
    limitations: [
      "Uses neutral dark shadow tint (`rgba(15, 23, 42, ...)`)—tint hue manually in CSS if matching warm surfaces.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-border-radius-visualizer": {
    slug: "css-border-radius-visualizer",
    summary:
      "Design asymmetric 8-value organic CSS `border-radius` blobs (`A% B% C% D% / ...`) with live SVG shape preview and copyable CSS.",
    whenToUse:
      "Create organic avatar backplates or soft hero accents without bloating bundle size with heavy SVG paths.",
    steps: [
      "Adjust Top-Left, Top-Right, Bottom-Right, and Bottom-Left corner percentage values.",
      "Preview the shape and copy the full CSS `border-radius:` declaration.",
    ],
    inputsAndOutputs: [
      "Inputs: Four percentage corner sliders/numbers.",
      "Outputs: SVG blob preview and 8-value CSS `border-radius` rule.",
    ],
    limitations: [
      "Pairs complementary vertical radii cleanly from four inputs; tweak slash-separated second halves directly in CSS for asymmetric vertical skews.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-glassmorphism-generator": {
    slug: "css-glassmorphism-generator",
    summary:
      "Generate frosted-glass CSS (`backdrop-filter: blur(...)`, translucent `rgba()` fill, and subtle border highlight) from tint color, opacity, and blur radius.",
    whenToUse: "Quickly tune legible translucent overlays over photography or colorful dashboards.",
    steps: [
      "Set Tint Color, Fill Opacity (0–1), and Blur (px).",
      "Copy the generated CSS rules including `-webkit-backdrop-filter` fallback.",
    ],
    inputsAndOutputs: [
      "Inputs: Hex tint, opacity, and blur radius in px.",
      "Output: Copyable glassmorphism CSS block.",
    ],
    limitations: [
      "Verify text contrast over busy background photos—glassmorphism fails readability easily if Fill Opacity sits too low (<0.65 over high-contrast imagery).",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-flexbox-playground": {
    slug: "css-flexbox-playground",
    summary:
      "Generate synchronized vanilla CSS Flexbox rules and Tailwind CSS utility equivalents for `flex-direction`, `justify-content`, `align-items`, `gap`, and `flex-wrap`.",
    whenToUse:
      "Handy cheat-sheet generator when translating Flexbox alignment setups between raw CSS and Tailwind components.",
    steps: [
      "Select Direction, `justify-content`, `align-items`, Gap (px), and Wrap toggle.",
      "Copy either the raw CSS rule set or Tailwind class list.",
    ],
    inputsAndOutputs: [
      "Inputs: Five core Flexbox container properties.",
      "Outputs: Synchronized CSS snippet and Tailwind utility string.",
    ],
    limitations: [
      "Generates container-level Flexbox properties; child `flex-grow`/`shrink`/`basis` rules are configured per item.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-grid-template-builder": {
    slug: "css-grid-template-builder",
    summary:
      "Generate responsive `repeat(auto-fit, minmax(..., 1fr))` or fixed equal-column CSS Grid rules alongside Tailwind `grid-cols-*` equivalents.",
    whenToUse:
      "Eliminate manual breakpoint media queries on card grids using clean intrinsic CSS `minmax()` rules.",
    steps: [
      "Pick Auto-Fit Responsive or Fixed Columns Track Strategy, set Columns or Min Card Width (px), and configure Grid Gap (px).",
      "Copy the generated CSS and Tailwind code.",
    ],
    inputsAndOutputs: [
      "Inputs: Grid strategy, track sizing, and pixel gap.",
      "Outputs: Clean CSS Grid declaration and Tailwind utility classes.",
    ],
    limitations: [
      "Uses `min(100%, <width>)` inside `minmax()` safely so mobile viewports narrower than Min Card Width never overflow horizontally.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-fluid-clamp-calculator": {
    slug: "css-fluid-clamp-calculator",
    summary:
      "Solve exact linear-interpolated CSS `clamp(min, preferred, max)` expressions in `rem` + `vw` between any two viewport widths.",
    whenToUse:
      "Scale display headings and section padding smoothly between 375px mobile screens and 1440px desktops without breakpoint jumps.",
    steps: [
      "Enter Min Size (px), Max Size (px), Min Viewport (px), and Max Viewport (px).",
      "Copy the exact calculated `clamp(...)` rule in `rem` units (16px root).",
    ],
    inputsAndOutputs: [
      "Inputs: Size bounds (px) and viewport bounds (px).",
      "Outputs: Copyable `clamp()` CSS rule plus intermediate viewport preview table.",
    ],
    limitations: [
      "Uses 1rem = 16px baseline assumption and combines `rem + vw` so users zooming browser fonts can still scale typography accessibly.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "modular-type-scale-generator": {
    slug: "modular-type-scale-generator",
    summary:
      "Compute harmonic font-size scales (`xs` to `5xl`) in `px` and `rem` using classic typographic ratios (Minor Third, Major Third, Perfect Fourth, Golden Ratio).",
    whenToUse:
      "Establish consistent visual hierarchy across body copy, subheadings, and hero titles in new design systems.",
    steps: [
      "Enter Base Font Size (px) and pick a Scale Ratio.",
      "Inspect the complete step table in `px` and `rem` and copy CSS variables.",
    ],
    inputsAndOutputs: [
      "Inputs: Base body size in pixels and ratio selector.",
      "Outputs: Multi-step typographic scale table and CSS custom properties.",
    ],
    limitations: [
      "Higher ratios like Golden Ratio (1.618) grow display steps steeply—clamp large headings on narrow mobile viewports.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-clip-path-polygon": {
    slug: "css-clip-path-polygon",
    summary:
      "Generate crisp geometric `clip-path: polygon(...)` CSS snippets for chevrons, angled hero dividers, hexagons, octagons, diamonds, and ribbons with SVG preview.",
    whenToUse: "Create sharp angled card edges or geometric avatar frames cleanly with pure CSS.",
    steps: [
      "Choose a Polygon Preset from the dropdown.",
      "Preview the geometry and copy the `clip-path: polygon(...)` CSS rule.",
    ],
    inputsAndOutputs: [
      "Input: Geometric preset selector.",
      "Outputs: Live SVG polygon preview and CSS `clip-path` snippet.",
    ],
    limitations: [
      "Percentage polygon vertices stretch proportionally to element aspect ratio unless placed inside fixed `aspect-square` containers.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-keyframe-animation-builder": {
    slug: "css-keyframe-animation-builder",
    summary:
      "Generate lightweight GPU-friendly CSS `@keyframes` snippets (`fade-up`, `pulse`, `float`, `slide-in`, `bounce`) with configurable duration and loop count.",
    whenToUse:
      "Drop crisp micro-interaction animations into static HTML or Tailwind projects without pulling in full JS animation libraries.",
    steps: [
      "Pick Animation Preset, Duration (ms), and toggle Loop Infinitely.",
      "Copy the `@keyframes` block and matching utility class (including `prefers-reduced-motion` safety guidance).",
    ],
    inputsAndOutputs: [
      "Inputs: Preset selector, duration (ms), and iteration toggle.",
      "Output: Ready CSS `@keyframes` declaration with `prefers-reduced-motion` media guard.",
    ],
    limitations: [
      "Uses transform/opacity properties cleanly for smooth 60fps compositing without animating layout properties.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-filter-generator": {
    slug: "css-filter-generator",
    summary:
      "Compose multi-function CSS `filter:` chains across blur, brightness, contrast, saturation, grayscale, and hue-rotate sliders.",
    whenToUse:
      "Prototype monochrome hover states, dimmed modal backdrops, or warm photo treatments directly in CSS.",
    steps: [
      "Tune Blur (px), Brightness (%), Contrast (%), Saturate (%), Grayscale (%), and Hue Rotate (deg).",
      "Copy the combined CSS `filter:` rule.",
    ],
    inputsAndOutputs: [
      "Inputs: Six CSS filter parameter values.",
      "Output: Clean CSS `filter:` snippet omitting unchanged default values.",
    ],
    limitations: [
      "Heavy CSS `blur()` filters on large scrolling elements can increase GPU repaint cost on lower-power mobile devices.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "css-specificity-calculator": {
    slug: "css-specificity-calculator",
    summary:
      "Compute and rank exact CSS Selector Specificity `(ID, Class/Attr/Pseudo-class, Element/Pseudo-element)` tuples for multiple selectors side-by-side.",
    whenToUse:
      "Settle cascade override mysteries quickly without slapping `!important` onto stylesheets.",
    steps: [
      "Paste CSS Selectors one per line.",
      "Inspect sorted specificity `(A, B, C)` scores from highest priority to lowest.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line CSS selector list.",
      "Output: Ranked specificity breakdown table (`IDs`, `Classes/Attrs`, `Tags`).",
    ],
    limitations: [
      "Handles standard selectors, `:is()`/`:not()`/`:where()` (zero weight for `:where`) heuristics; complex nested `@scope` or `@layer` cascade weights require layer-order context.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "svg-wave-divider-generator": {
    slug: "svg-wave-divider-generator",
    summary:
      "Generate lightweight responsive `viewBox` SVG wave section dividers with configurable wave fill color, cycles, and height.",
    whenToUse:
      "Break up flat vertical landing-page bands cleanly using ~300-byte inline SVGs instead of heavy PNG banners.",
    steps: [
      "Set Wave Fill Color, Wave Cycles, and Wave Height (px).",
      "Preview the smooth sine-curve divider and copy or download the `.svg` markup.",
    ],
    inputsAndOutputs: [
      "Inputs: Hex fill color, wave cycle count, and height in pixels.",
      "Outputs: Live SVG preview, markup code, and `.svg` download.",
    ],
    limitations: [
      'Uses `preserveAspectRatio="none"` cleanly for fluid edge-to-edge section stretches.',
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "svg-organic-blob-generator": {
    slug: "svg-organic-blob-generator",
    summary:
      "Synthesize smooth closed cubic-Bezier SVG blob shapes deterministically from a seed number, vertex count (5–12), and fill color.",
    whenToUse:
      "Generate repeatable organic backdrop shapes for hero illustrations, avatar frames, or brand badges.",
    steps: [
      "Choose Blob Color, Control Vertices (5–12), and Shape Seed.",
      "Preview the closed vector and copy/download the `.svg` code.",
    ],
    inputsAndOutputs: [
      "Inputs: Fill hex, vertex count, and deterministic PRNG seed.",
      "Outputs: Live SVG preview and downloadable `.svg` file.",
    ],
    limitations: [
      "Produces closed smooth-tangent splines (`C`/`S` Bezier approximation) centered in a `200x200` viewBox.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "svg-pattern-background-maker": {
    slug: "svg-pattern-background-maker",
    summary:
      'Create repeatable Dot, Grid, or Diagonal Stripe SVG tile patterns encoded as compact CSS `url("data:image/svg+xml,...")` backgrounds.',
    whenToUse:
      "Add subtle blueprint grids or tactile dot-matrix card textures with zero extra image HTTP requests.",
    steps: [
      "Select Pattern Type (Dots, Grid, Diagonal Stripes), Tile Size (px), Ink Color, and Ink Opacity.",
      "Preview the repeating pattern and copy the CSS `background-image:` snippet.",
    ],
    inputsAndOutputs: [
      "Inputs: Pattern style, pixel spacing, ink hex, and opacity.",
      "Outputs: Tiled SVG preview and ready-to-paste CSS rule.",
    ],
    limitations: [
      "URL-encodes inline SVG safely for broad CSS background compatibility without Base64 bloat.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "pwa-manifest-json-generator": {
    slug: "pwa-manifest-json-generator",
    summary:
      "Generate a clean Progressive Web App `site.webmanifest` JSON file configuring `name`, `short_name`, `start_url`, `theme_color`, `background_color`, and `display` mode.",
    whenToUse:
      "Bootstrap installable web-app manifests cleanly when launching mobile-friendly web utilities or dashboards.",
    steps: [
      "Fill in App Name, Short Name, Start URL, Theme Color, Background Color, and Display Mode (`standalone`, `minimal-ui`, etc.).",
      "Download `site.webmanifest` and link it inside `<head>` alongside matching PNG icons.",
    ],
    inputsAndOutputs: [
      "Inputs: PWA metadata fields and color values.",
      "Output: Validated JSON `site.webmanifest` preview and download.",
    ],
    limitations: [
      "References standard `192x192` and `512x512` icon paths—generate matching PNG icons via Favicon Generator and register a Service Worker separately if offline installability is required.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "font-pairing-previewer": {
    slug: "font-pairing-previewer",
    summary:
      "Pick curated editorial, geometric, technical, or brutalist Display + Body + Monospace typography stacks with ready CSS variables and Google Fonts import hints.",
    whenToUse:
      "Accelerate visual typography pairing decisions when starting new landing pages, docs hubs, or SaaS dashboards.",
    steps: [
      "Select a Curated Font Pairing preset.",
      "Inspect recommended font families, fallback stacks, and copy the CSS variables.",
    ],
    inputsAndOutputs: [
      "Input: Curated pairing style selector.",
      "Output: CSS `:root` font stacks and Google Fonts import snippet.",
    ],
    limitations: [
      "Outputs clean CSS variable recipes and fallback system fonts rather than downloading `.woff2` font files directly.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "json-ld-schema-generator": {
    slug: "json-ld-schema-generator",
    summary:
      'Generate valid Schema.org `<script type="application/ld+json">` structured data blocks for `Article`, `Product`, `SoftwareApplication`, `Organization`, or `FAQPage`.',
    whenToUse:
      "Build factual structured metadata accurately matching visible on-page copy without hand-typing nested JSON-LD keys.",
    steps: [
      "Select Schema Type and enter Title / Name, Canonical URL, and Description (or `Question | Answer` lines for FAQPage).",
      "Copy the formatted JSON-LD `<script>` tag into your `<head>`.",
    ],
    inputsAndOutputs: [
      "Inputs: Schema type selector and factual page metadata.",
      'Output: Clean escaped `<script type="application/ld+json">` snippet.',
    ],
    limitations: [
      "Always ensure every JSON-LD claim (especially FAQs, product prices, and organization facts) appears visibly on the page and avoid fabricated ratings or reviews.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "social-og-card-previewer": {
    slug: "social-og-card-previewer",
    summary:
      "Inspect OpenGraph (`og:*`) and X (`twitter:*`) social link card metadata character fit alongside copyable `<meta>` HTML tags.",
    whenToUse:
      "Double-check title truncation and image URL formatting before deploying blog posts or product launch pages.",
    steps: [
      "Enter Page Title, Description, Canonical URL, and OG Image URL.",
      "Review character counts, card preview text, and copy the generated `<meta>` block.",
    ],
    inputsAndOutputs: [
      "Inputs: Page title, description, canonical URL, and OG image URL.",
      "Outputs: Social card preview summary and ready HTML meta tags.",
    ],
    limitations: [
      "Verifies tag syntax and recommended length bounds offline without fetching external remote `og:image` URLs.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "serp-title-pixel-width-checker": {
    slug: "serp-title-pixel-width-checker",
    summary:
      "Estimate Google desktop SERP title pixel width (targeting <= 580 px) and meta description character length (targeting <= 155 chars) to spot mid-phrase ellipses.",
    whenToUse:
      "Refine page titles and meta descriptions before publishing new landing pages or documentation guides.",
    steps: [
      "Enter your Title Tag and Meta Description.",
      "Check estimated pixel width, character totals, and simulated SERP truncation preview.",
    ],
    inputsAndOutputs: [
      "Inputs: Title string and meta description string.",
      "Outputs: Estimated pixel width, char counts, and Pass/Trim status indicators.",
    ],
    limitations: [
      "Uses proportional Arial character-width heuristics (~580px SERP limit); Google dynamically rewrites snippets depending on user search query.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "canonical-hreflang-tag-builder": {
    slug: "canonical-hreflang-tag-builder",
    summary:
      'Generate self-referencing `<link rel="canonical">` and multi-region `<link rel="alternate" hreflang="...">` SEO head tags including `x-default` checks.',
    whenToUse:
      "Prevent duplicate-content indexing issues across localized `/en`, `/de`, `/es`, or `/fr` site routes.",
    steps: [
      "Enter Canonical URL and `locale | url` pairs (one per line).",
      "Copy the generated HTML `<link>` block into your localized `<head>`.",
    ],
    inputsAndOutputs: [
      "Inputs: Canonical URL and multi-line `locale|URL` list.",
      'Output: Clean HTML `<link rel="canonical">` and `<link rel="alternate">` tag snippet.',
    ],
    limitations: [
      "Hreflang annotations must be bidirectional across every alternate page—verify every listed target URL returns the reciprocal tags.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "bulk-utm-csv-builder": {
    slug: "bulk-utm-csv-builder",
    summary:
      "Combine a landing URL with one `utm_source`, multiple comma-separated mediums, and multiple campaign names to generate a full matrix of tagged URLs plus CSV export.",
    whenToUse:
      "Saves tedious spreadsheet concatenation when launching multi-channel email, social, and partner tracking campaigns.",
    steps: [
      "Enter Landing Page URL, `utm_source`, comma-separated Mediums, and Campaign Names (one per line).",
      "Inspect the Cartesian matrix of properly encoded UTM URLs and download the CSV.",
    ],
    inputsAndOutputs: [
      "Inputs: Base URL, source, medium list, and campaign list.",
      "Outputs: Tagged URL table and downloadable CSV mapping campaign parameters.",
    ],
    limitations: [
      "Encodes parameters cleanly via URLSearchParams and lowercases spacing safely where consistent—always use matching naming conventions across analytics reports.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "whatsapp-mailto-link-generator": {
    slug: "whatsapp-mailto-link-generator",
    summary:
      "Generate properly percent-encoded WhatsApp `https://wa.me/...` click-to-chat deep links and prefilled `mailto:` links with subject and body parameters.",
    whenToUse:
      "Add friction-free quote inquiry or customer support CTAs on contact pages without breaking spaces or `&` symbols.",
    steps: [
      "Select WhatsApp or Mailto Link Type, enter phone (digits + country code) or email address, optional subject, and prefilled message.",
      "Copy the encoded URL or HTML anchor tag.",
    ],
    inputsAndOutputs: [
      "Inputs: Link mode, phone/email target, subject, and message copy.",
      "Output: Valid percent-encoded deep link and ready HTML `<a>` snippet.",
    ],
    limitations: [
      "WhatsApp numbers strip punctuation automatically (`+`, spaces, dashes) to build `wa.me/<digits>` per WhatsApp documentation.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "redirect-csv-to-rules": {
    slug: "redirect-csv-to-rules",
    summary:
      "Convert `old_path,new_path` redirect CSV maps into copy-ready Netlify `_redirects`, Vercel `vercel.json`, or Nginx rewrite rules.",
    whenToUse:
      "Migrate legacy blog slugs during static hosting switches without formatting dozens of JSON objects by hand.",
    steps: [
      "Paste `old_path, new_path` pairs one per line and pick Output Format.",
      "Copy or download the formatted platform config rules.",
    ],
    inputsAndOutputs: [
      "Inputs: Source/destination path lines and hosting target selector.",
      "Output: Formatted Netlify, Vercel, or Nginx 301 redirect rules.",
    ],
    limitations: [
      "Generates literal permanent 301 path redirects; test edge query preservation and trailing-slash behavior on preview deploys.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "ppc-keyword-permutation-mixer": {
    slug: "ppc-keyword-permutation-mixer",
    summary:
      'Generate Cartesian combinations of Modifier Column A x Core Term Column B formatted cleanly as Broad, `"Phrase"`, or `[Exact]` match search ad keywords.',
    whenToUse:
      "Build tightly structured Google Ads or Microsoft Ads keyword ad groups in seconds without spreadsheet `CONCAT` formulas.",
    steps: [
      "List intent modifiers in Column A and core terms in Column B.",
      "Pick Broad, Phrase, or Exact Match Type.",
      "Copy the full keyword permutation list.",
    ],
    inputsAndOutputs: [
      "Inputs: Two newline term lists and search match type selector.",
      "Outputs: Combination count metric and formatted keyword list.",
    ],
    limitations: [
      "Capped prudently for browser responsiveness on very large lists; audit combined negative keywords separately inside your ad account.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "break-even-roas-cpa-target": {
    slug: "break-even-roas-cpa-target",
    summary:
      "Compute exact Break-Even ROAS (`1 / grossMargin`), maximum allowable Cost Per Acquisition (Max CPA $), and contribution profit per order before ads.",
    whenToUse:
      "Establish hard efficiency guardrails for Google/Meta bidding targets so ad scale never bleeds cash.",
    steps: [
      "Enter Average Order Value ($), COGS & Shipping ($), and Payment Fee (%).",
      "Inspect Gross Contribution Margin, Max Break-Even CPA ($), and Break-Even ROAS multiple.",
    ],
    inputsAndOutputs: [
      "Inputs: AOV $, direct COGS+shipping $, and gateway fee %.",
      "Outputs: Pre-ad profit margin %, Max CPA $, and Break-Even ROAS target.",
    ],
    limitations: [
      "Models single-order contribution before fixed overhead, refunds, and repeat LTV—adjust AOV conservatively if return rates are high.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "ad-copy-character-limits": {
    slug: "ad-copy-character-limits",
    summary:
      "Audit ad headlines and primary copy simultaneously against Google Search Ads (30/90), Meta Primary/Headline (125/40), LinkedIn, and X character ceilings.",
    whenToUse:
      "Catch 32-character headline overflows across campaigns before bulk CSV uploads fail validation.",
    steps: [
      "Paste your Ad Headline and Primary Text / Description.",
      "Review Pass/Over status and remaining characters in the multi-platform table.",
    ],
    inputsAndOutputs: [
      "Inputs: Headline and body copy strings.",
      "Output: Multi-channel limit check table.",
    ],
    limitations: [
      "Platform ad specs evolve periodically and double-width CJK characters count as 2 in some ad systems—verify inside live ad managers prior to launch.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "podcast-chapter-timestamp-formatter": {
    slug: "podcast-chapter-timestamp-formatter",
    summary:
      "Normalize rough video or podcast notes into chronological `MM:SS` or `HH:MM:SS` YouTube/podcast chapter markers anchored cleanly from `00:00`.",
    whenToUse:
      "Format show notes quickly so YouTube unlocks clickable chapter scrub bars without rejecting unsorted timestamps.",
    steps: [
      "Paste raw `timestamp title` lines into Timestamps & Titles.",
      "Inspect chronological order, `00:00` anchor check, and copy the cleaned chapter list.",
    ],
    inputsAndOutputs: [
      "Input: Multi-line timestamps and labels.",
      "Outputs: Chronologically sorted `00:00 Label` description block and chapter validation status.",
    ],
    limitations: [
      "YouTube requires at least 3 chapters >=10 seconds apart starting strictly at `00:00`—check flagged warnings before publishing.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "batch-qr-zip-generator": {
    slug: "batch-qr-zip-generator",
    summary:
      "Generate crisp vector SVG QR codes for up to 50 URLs, SKUs, or ticket IDs simultaneously and bundle every `.svg` file into one downloadable `.zip` archive.",
    whenToUse:
      "Produce printable table-tent menus, asset tags, or event badge QRs in bulk without scripting a CLI library.",
    steps: [
      "Paste up to 50 URLs or payloads (one per line) and choose Foreground Color hex.",
      "Generate and download the `.zip` containing cleanly named `.svg` QR files.",
    ],
    inputsAndOutputs: [
      "Inputs: Newline payloads (max 50) and hex foreground color.",
      "Outputs: Generated QR count and downloadable `.zip` archive of SVGs.",
    ],
    limitations: [
      "Always keep high contrast between Foreground Color and white/light print surfaces so smartphone cameras scan reliably.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "barcode-code39-svg-generator": {
    slug: "barcode-code39-svg-generator",
    summary:
      "Encode uppercase alphanumeric SKUs, bin locations, or asset tags (`A–Z`, `0–9`, `- . $ / + % space`) into crisp scannable Code-39 SVG vector barcodes.",
    whenToUse:
      "Quickly generate printable warehouse shelf labels or equipment ID tags straight from the browser.",
    steps: [
      "Enter Barcode Text using supported Code-39 characters.",
      "Preview the crisp vector barcode with human-readable label and download `.svg`.",
    ],
    inputsAndOutputs: [
      "Input: Valid Code-39 text string.",
      "Outputs: Live SVG Code-39 barcode preview and downloadable `.svg` file.",
    ],
    limitations: [
      "Code-39 encodes uppercase letters, digits, and seven symbols only (lowercase inputs convert cleanly to uppercase); long strings widen proportionally.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "rss-atom-feed-generator": {
    slug: "rss-atom-feed-generator",
    summary:
      'Build a valid XML-escaped RSS 2.0 syndication feed (`<rss version="2.0">`) from feed title, site URL, and semicolon-delimited item entries.',
    whenToUse:
      "Generate or repair static `feed.xml` syndication files for hand-built blogs or changelogs.",
    steps: [
      "Enter Feed Title, Site URL, and post entries (`Title | URL | Date | Summary` per line).",
      "Copy or download the valid `rss.xml` output.",
    ],
    inputsAndOutputs: [
      "Inputs: Feed metadata and pipe-delimited post entries.",
      "Output: Valid escaped RSS 2.0 XML file.",
    ],
    limitations: [
      "Emits clean summary `<description>` items rather than full escaped `<content:encoded>` HTML article bodies.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "security-txt-generator": {
    slug: "security-txt-generator",
    summary:
      "Create an RFC 9116 compliant `/.well-known/security.txt` vulnerability disclosure policy file with Contact URI, Policy URL, Expires ISO timestamp, and Preferred-Languages.",
    whenToUse:
      "Make it easy for security researchers to reach your team responsibly before hosting production apps.",
    steps: [
      "Fill in Security Contact (`mailto:` or `https:`), Disclosure Policy URL, Expires Date, and Preferred Languages.",
      "Download `security.txt` and serve it at `/.well-known/security.txt`.",
    ],
    inputsAndOutputs: [
      "Inputs: Disclosure contact, policy URL, expiry date, and languages.",
      "Output: Valid RFC 9116 `security.txt` file preview and download.",
    ],
    limitations: [
      "RFC 9116 requires a future `Expires` timestamp—set a calendar reminder to renew before expiration; optional PGP signing must be added locally with GPG.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "humans-txt-generator": {
    slug: "humans-txt-generator",
    summary:
      "Build a friendly `/humans.txt` file crediting team roles, contributors, and your website technology stack.",
    whenToUse:
      "Add clean human attribution at the root of static sites, indie tools, or agency launches.",
    steps: ["List Team / Role Lines and Tech Stack components.", "Copy or download `humans.txt`."],
    inputsAndOutputs: [
      "Inputs: Team attribution lines and technology stack summary.",
      "Output: Formatted `/humans.txt` file.",
    ],
    limitations: [
      "Informational text convention only—remember not to publish private personal contact emails you prefer kept off crawlers.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "ads-txt-validator": {
    slug: "ads-txt-validator",
    summary:
      "Audit `ads.txt` lines offline against the IAB Tech Lab specification (ad system domain, publisher account ID, `DIRECT`/`RESELLER` relationship, optional TAG ID).",
    whenToUse:
      "Spot missing commas, typos in `DIRECT`/`RESELLER`, or malformed publisher lines before publishing `/ads.txt` to your site root.",
    steps: [
      "Paste your draft `ads.txt` lines into ads.txt Content.",
      "Inspect per-line validation status, error explanations, and normalized clean `ads.txt` output.",
    ],
    inputsAndOutputs: [
      "Input: Raw `ads.txt` lines including `#` comments.",
      "Outputs: Line-by-line pass/error diagnostics table and normalized output.",
    ],
    limitations: [
      "Validates local IAB syntax rules only—does not verify live publisher account ownership or connect to any ad network.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "llms-txt-generator": {
    slug: "llms-txt-generator",
    summary:
      "Generate a clean structured `/llms.txt` Markdown index outlining your project summary and curated documentation section links.",
    whenToUse:
      "Publish a compact machine-friendly index alongside `robots.txt` and `sitemap.xml` for developer docs and open-source hubs.",
    steps: [
      "Enter Project Name, One-Line Summary, and `Section | URL | Note` link lines.",
      "Copy or download the formatted `llms.txt` file.",
    ],
    inputsAndOutputs: [
      "Inputs: Project overview and pipe-delimited link entries.",
      "Output: Clean `llms.txt` Markdown index file.",
    ],
    limitations: [
      "`llms.txt` is an emerging community convention rather than a universal search standard like `sitemap.xml`.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "html-heading-hierarchy-auditor": {
    slug: "html-heading-hierarchy-auditor",
    summary:
      "Scan pasted HTML markup locally to extract `<h1>`–`<h6>` outline order and flag missing `<h1>`, multiple `<h1>` elements, or skipped heading jumps (such as H1 directly to H3).",
    whenToUse:
      "Verify accessible document landmark outline on new landing pages or CMS templates before publishing.",
    steps: [
      "Paste rendered HTML snippet into HTML Markup.",
      "Inspect H1 count, skipped-level warnings, and the nested heading outline table.",
    ],
    inputsAndOutputs: [
      "Input: HTML snippet string.",
      "Outputs: Heading distribution metrics, hierarchy warnings, and sequential outline table.",
    ],
    limitations: [
      "Analyzes static HTML strings without executing client-side JavaScript or evaluating CSS visual hiding (`sr-only`).",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
  "microdata-opengraph-extractor": {
    slug: "microdata-opengraph-extractor",
    summary:
      "Parse any pasted HTML `<head>` snippet locally via browser DOMParser to extract `<title>`, meta description, canonical URL, and all OpenGraph (`og:*`) and Twitter tags.",
    whenToUse:
      "Audit `View Page Source` `<head>` snippets quickly when verifying SEO meta completeness across deployments.",
    steps: [
      "Paste HTML `<head>` markup into HTML `<head>` Snippet.",
      "Inspect extracted tag table and missing-essential alerts.",
    ],
    inputsAndOutputs: [
      "Input: HTML `<head>` source snippet.",
      "Outputs: Core SEO tag status cards and extracted property/content table.",
    ],
    limitations: [
      "Operates strictly on pasted HTML strings without fetching remote URLs across CORS.",
    ],
    privacyNote: DESIGN_SEO_PRIVACY,
  },
};
