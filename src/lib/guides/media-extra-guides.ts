import type { ToolGuideMap } from "./types";

const MEDIA_PRIVACY =
  "Images, PCM WAV audio, video frames, and subtitle files are decoded and rendered inside local browser memory (Canvas, Image, Web Audio/PCM DataView, and HTMLVideoElement)—no media uploads leave your device. Hosted pages load cookie-free analytics and Google Fonts.";

export const MEDIA_EXTRA_GUIDES: ToolGuideMap = {
  "image-rotate-flip": {
    slug: "image-rotate-flip",
    summary:
      "Rotate images clockwise by 90°, 180°, or 270° and mirror horizontally or vertically on a clean HTML5 canvas without quality re-encoding loss when exporting PNG.",
    whenToUse:
      "Fixes sideways smartphone photos, mirrored webcam captures, or upside-down document scans before uploading.",
    steps: [
      "Upload any browser-decodable image file.",
      "Select Rotation angle and toggle Flip Horizontally or Flip Vertically.",
      "Preview dimensions and download the transformed PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image file plus rotation/flip controls.",
      "Output: Transformed PNG download preserving full pixel clarity.",
    ],
    limitations: [
      "Outputs PNG by default, which is lossless but may yield larger files than compressed JPEG photographs.",
      "Exceeding browser canvas dimension limits (handled by IJM safety checks) is blocked cleanly.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-adjustments-filter": {
    slug: "image-adjustments-filter",
    summary:
      "Tune image brightness, contrast, and saturation percentages via Canvas 2D pixel filters and download a crisp PNG/JPG export.",
    whenToUse:
      "Quick way to brighten dark receipt scans, punch up product thumbnails, or desaturate busy background banners.",
    steps: [
      "Upload a local image.",
      "Set Brightness (%), Contrast (%), and Saturation (%) around 100% baseline.",
      "Download the adjusted PNG output.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image plus numeric Brightness, Contrast, and Saturation % values.",
      "Output: Filtered PNG image download.",
    ],
    limitations: [
      "Destructive one-shot filter render rather than non-destructive RAW Lightroom layers; keep a backup of source photography.",
      "Applies uniform global adjustments across the entire frame.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-grayscale-threshold": {
    slug: "image-grayscale-threshold",
    summary:
      "Convert color photos to perceptual luminance grayscale (ITU-R BT.709 weights) or sharp 1-bit pure black-and-white threshold scans.",
    whenToUse:
      "Ideal for preparing crisp high-contrast whiteboard captures, signature scans, or clean monochrome receipts for OCR.",
    steps: [
      "Upload an image file.",
      "Choose Luminance Grayscale or Pure B/W Threshold and set Threshold Cutoff (0–255).",
      "Download the processed PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, mode selector, and 0–255 threshold cutoff.",
      "Output: Monochrome PNG image.",
    ],
    limitations: [
      "Global hard thresholding assumes reasonably even lighting—heavy shadows across paper can clip dark corners black.",
      "Preserves alpha transparency channels untouched.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-blur-pixelate": {
    slug: "image-blur-pixelate",
    summary:
      "Pixelate either an entire image or a centered 50% privacy region via square pixel-block averaging inside local browser memory.",
    whenToUse:
      "Useful for obscuring sensitive dashboard cards or obscuring low-resolution previews quickly before sharing screenshots.",
    steps: [
      "Upload a local screenshot or image.",
      "Set Pixel Block Size (px) and toggle whether to pixelate the centered 50% box or the whole frame.",
      "Download the pixelated PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, block size (px), and region toggle.",
      "Output: Pixelated PNG file.",
    ],
    limitations: [
      "Targets either full frame or the centered 50% box rather than arbitrary freehand brush masks—for custom crop masking, crop or redact beforehand.",
      "Choose a large block size relative to sensitive text height so characters cannot be inferred visually.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-border-frame": {
    slug: "image-border-frame",
    summary:
      "Wrap any image in a uniform gallery matte border or classic wide-bottom Polaroid frame using any hex border color.",
    whenToUse:
      "Great for framing screenshots in newsletters, adding breathing room around square avatars, or creating instant Polaroid prints.",
    steps: [
      "Upload a local image.",
      "Choose Border Width (px), Frame Color, and whether to add extra Polaroid bottom margin.",
      "Download the framed PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, border width, color hex, and Polaroid toggle.",
      "Output: Framed PNG expanded by the border dimensions.",
    ],
    limitations: [
      "Expands total output pixel dimensions rather than cropping inside the existing image.",
      "Does not render handwritten caption fonts inside the Polaroid margin (pair with Caption & Meme Maker if text is needed).",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-rounded-circle-crop": {
    slug: "image-rounded-circle-crop",
    summary:
      "Clip photos into centered 1:1 transparent circular avatars or rounded-corner square badges exported as alpha-transparent PNGs.",
    whenToUse:
      "Perfect for team profile pictures, Slack/GitHub avatars, and app icon badges needing transparent corners.",
    steps: [
      "Upload a portrait or logo image.",
      "Keep Circular crop enabled for a 1:1 round avatar, or uncheck and pick Corner Radius % for squircle/rounded badges.",
      "Download the transparent-background PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, circular mode toggle, and corner radius percentage.",
      "Output: Alpha-transparent PNG with clipped corners.",
    ],
    limitations: [
      "Circular crop takes a centered square region using the shorter image dimension—pre-crop off-center portraits first if the subject sits near an edge.",
      "Outputs PNG only because JPEG does not support transparent corners.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-watermark-overlay": {
    slug: "image-watermark-overlay",
    summary:
      "Stamp semi-transparent single corner text watermarks or diagonal tiled copyright patterns across any image locally.",
    whenToUse:
      "Useful for sharing draft client proofs, photography previews, or property listings with subtle ownership marks.",
    steps: [
      "Upload an image file.",
      "Enter Watermark Text, set Opacity, and toggle diagonal full-frame tiling.",
      "Download the watermarked PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, watermark label, opacity (0–1), and tiling toggle.",
      "Output: Watermarked PNG image.",
    ],
    limitations: [
      "Rasterizes text cleanly into pixels, so overly light opacities against bright skies may lose legibility.",
      "Watermarking deters casual reuse visually but is not a cryptographic ownership proof.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "svg-to-png": {
    slug: "svg-to-png",
    summary:
      "Render crisp scalable SVG vector files into high-DPI PNG or JPEG bitmaps at 1x to 4x pixel scale multipliers locally.",
    whenToUse:
      "Essential when social platforms, Notion, or legacy apps reject .svg uploads and demand Retina PNGs.",
    steps: [
      "Upload an .svg file (loaded cleanly inside local browser blob memory).",
      "Choose Scale Multiplier (1–4x) and Output Format (PNG or JPEG).",
      "Download the rasterized image.",
    ],
    inputsAndOutputs: [
      "Inputs: .svg file, scale multiplier (1–4x), and output format selector.",
      "Output: High-DPI raster PNG or JPG file.",
    ],
    limitations: [
      "SVGs referencing external web fonts or external cross-origin images may fall back to system fonts when rendered inside a sandboxed canvas image.",
      "Make sure the SVG defines viewBox or width/height attributes for accurate aspect sizing.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-to-ico": {
    slug: "image-to-ico",
    summary:
      "Pack any uploaded logo or icon image into a genuine multi-resolution binary .ICO icon containing embedded 16x16, 32x32, and 48x48 PNG icon frames.",
    whenToUse:
      "Ideal when creating classic /favicon.ico files for browsers, Windows shortcuts, or Electron desktop apps.",
    steps: [
      "Upload a square logo or high-res PNG/JPG/SVG image.",
      "Run the packer to resample 16px, 32px, and 48px PNG layers and write binary ICO headers.",
      "Download favicon.ico.",
    ],
    inputsAndOutputs: [
      "Input: Local image file (square sources produce zero squashing).",
      "Output: Multi-entry binary .ico file (16x16, 32x32, 48x48).",
    ],
    limitations: [
      "Non-square inputs stretch or center-fit depending on aspect ratio—crop logos to 1:1 first for sharp browser tabs.",
      "Packs modern PNG-compressed ICO directories supported by all current browsers and Windows Vista+.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-grid-splitter": {
    slug: "image-grid-splitter",
    summary:
      "Slice an image evenly into Columns x Rows rectangular PNG tiles and bundle all numbered slices inside a downloadable .zip archive.",
    whenToUse:
      "Great for splitting panoramic banners into 3x1 or 3x3 social grids or slicing game sprite tilesheets cleanly.",
    steps: [
      "Upload a source image.",
      "Enter Columns and Rows grid counts.",
      "Download the .zip archive containing numbered tile PNGs (row-col).",
    ],
    inputsAndOutputs: [
      "Inputs: Image file plus integer Columns and Rows counts.",
      "Outputs: Tile dimension metrics and .zip package of PNG slices.",
    ],
    limitations: [
      "Pixel dimensions that do not divide evenly by columns/rows floor cleanly per tile, dropping fractional remainder pixels at the far edge.",
      "Exports uncompressed lossless PNG tiles inside a ZIP.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-stitch-merge": {
    slug: "image-stitch-merge",
    summary:
      "Combine two or more uploaded images side-by-side horizontally or stacked vertically with configurable gap spacing into one PNG collage.",
    whenToUse:
      "Handy for before-and-after comparison screenshots, mobile app walkthrough strips, or combining multi-part tall captures.",
    steps: [
      "Upload two or more image files.",
      "Choose Horizontal or Vertical Direction and Gap Spacing (px).",
      "Download the combined PNG canvas.",
    ],
    inputsAndOutputs: [
      "Inputs: Multiple local images, layout direction, and pixel gap.",
      "Output: Single composite PNG image.",
    ],
    limitations: [
      "Draws images at native resolution aligned to the top/left axis without scaling mismatched image sizes up or down.",
      "Keep combined pixel width/height within browser canvas safety limits.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-strip-exif": {
    slug: "image-strip-exif",
    summary:
      "Remove EXIF camera models, GPS coordinates, timestamps, and embedded XMP/IPTC metadata by redrawing raw pixels cleanly onto an in-memory canvas.",
    whenToUse:
      "Recommended before posting personal smartphone photos onto public forums, classifieds, or anonymous submissions.",
    steps: [
      "Upload a JPEG, PNG, or WebP photograph.",
      "Set Re-encode Quality (for JPEG output).",
      "Download the clean metadata-free file.",
    ],
    inputsAndOutputs: [
      "Inputs: Local photo and output quality setting.",
      "Output: Newly encoded image bytes free of EXIF/GPS/XMP blocks.",
    ],
    limitations: [
      "Re-encoding pixels inherently applies fresh canvas compression to JPEG inputs and drops embedded wide-gamut ICC color profiles (converting to standard sRGB).",
      "Does not erase visible faces, license plates, or watermarks inside the image itself.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-exif-chunk-inspector": {
    slug: "image-exif-chunk-inspector",
    summary:
      "Parse binary PNG chunks (IHDR, pHYs, tEXt, iTXt, IEND) and JPEG segment markers (APP0 JFIF, APP1 EXIF/XMP, SOF0, DQT) locally.",
    whenToUse:
      "Verify whether a PNG carries hidden tEXt generation prompts/comments or confirm whether EXIF APP1 headers were truly stripped from a JPEG.",
    steps: [
      "Upload a .png or .jpg/.jpeg file.",
      "Inspect the structural marker/chunk table listing byte sizes and text previews.",
    ],
    inputsAndOutputs: [
      "Input: PNG or JPEG image file.",
      "Outputs: Detected container format and ordered table of binary segments/chunks.",
    ],
    limitations: [
      "Displays container segment structure and raw PNG tEXt strings rather than full TIFF-tag EXIF GPS coordinate decoding.",
      "Supports PNG and JPEG markers; WebP RIFF/AVIF ISOBMFF containers report Unsupported/Unknown.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-color-histogram": {
    slug: "image-color-histogram",
    summary:
      "Sample image pixel RGB channels locally to render an interactive SVG Red, Green, Blue, and Luminance distribution chart alongside tonal metrics.",
    whenToUse:
      "Useful for checking shadow clipping, highlight blowouts, or color balance bias in photography and UI artwork.",
    steps: [
      "Upload any browser-readable image.",
      "Inspect the 256-bin SVG histogram chart and mean brightness / clipping metrics.",
    ],
    inputsAndOutputs: [
      "Input: Local image file.",
      "Outputs: SVG R/G/B/Luminance distribution chart and shadow/highlight key metrics.",
    ],
    limitations: [
      "Evaluates canvas-decoded sRGB pixel values in 8-bit 0–255 channels rather than 12/14-bit camera RAW sensor data.",
      "Very large images may stride-sample pixels for instantaneous responsiveness.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-invert-negative": {
    slug: "image-invert-negative",
    summary:
      "Compute exact RGB channel complements (255 - R, 255 - G, 255 - B) on every pixel while preserving the original alpha transparency channel.",
    whenToUse:
      "Helpful for flipping light UI icons for dark-mode mockups, inspecting film negatives, or high-contrast dark chart conversions.",
    steps: ["Upload an image.", "Run inversion and download the negative PNG."],
    inputsAndOutputs: [
      "Input: Local image file.",
      "Output: Inverted-RGB PNG preserving original transparency.",
    ],
    limitations: [
      "Direct mathematical RGB inversion differs from photographic orange-mask color-negative film inversion, which needs color-curve compensation.",
      "Exports PNG to retain alpha channels cleanly.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-sepia-duotone": {
    slug: "image-sepia-duotone",
    summary:
      "Transform photos with warm archival Sepia matrices or interpolate luminance dynamically between two custom Duotone shadow and highlight hex colors.",
    whenToUse:
      "Great for creating cohesive Spotify-style campaign covers, editorial blog headers, or uniform brand hero imagery.",
    steps: [
      "Upload a photo.",
      "Choose Classic Sepia or Custom Duotone, and pick Shadow and Highlight colors for duotone mapping.",
      "Download the graded PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Image file, preset selector, and two hex color stops.",
      "Output: Color-graded PNG image.",
    ],
    limitations: [
      "Duotone mode maps grayscale pixel luminance linearly between two selected hex stops, discarding original hue differences.",
      "Exports lossless PNG files.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-posterize-quantize": {
    slug: "image-posterize-quantize",
    summary:
      "Quantize continuous tonal gradients down to N crisp discrete steps (2–16 levels) per RGB channel for screen-print and pop-art aesthetics.",
    whenToUse:
      "Ideal for stylized poster illustrations, stencil preparation, or retro graphics look-development.",
    steps: [
      "Upload a local image.",
      "Select Levels per Channel (2 to 16).",
      "Download the posterized PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image and integer levels per channel (2–16).",
      "Output: Color-quantized PNG image.",
    ],
    limitations: [
      "Applies independent per-channel uniform quantization rather than adaptive K-means palette extraction (no dithering).",
      "2 levels per channel yields at most 8 primary corner colors.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-meme-banner-maker": {
    slug: "image-meme-banner-maker",
    summary:
      "Render bold stroked impact-style top and bottom captions directly onto any uploaded image inside your browser.",
    whenToUse:
      "Quick way to add top/bottom annotations or team jokes onto screenshots without visiting ad-heavy meme sites.",
    steps: [
      "Upload a base image.",
      "Type Top Caption and/or Bottom Caption.",
      "Download the annotated PNG image.",
    ],
    inputsAndOutputs: [
      "Inputs: Image file and Top/Bottom text strings.",
      "Output: Composite PNG with black-outlined white caption typography.",
    ],
    limitations: [
      "Very long captions scale down to fit canvas width—keep labels punchy for legible outline strokes.",
      "Single centered top and bottom text positions.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-social-media-sizer": {
    slug: "image-social-media-sizer",
    summary:
      "Center-crop (cover fit) and resample any image cleanly to OpenGraph (1200x630), Instagram Square (1080x1080), Vertical Story (1080x1920), or YouTube Thumbnail (1280x720).",
    whenToUse:
      "Saves opening design tools when resizing hero photos into exact platform share cards.",
    steps: [
      "Upload a source image.",
      "Select the Target Preset resolution.",
      "Download the cropped and scaled PNG asset.",
    ],
    inputsAndOutputs: [
      "Inputs: Source image and preset size selector.",
      "Output: Exact pixel-dimension PNG matching the chosen preset.",
    ],
    limitations: [
      "Uses geometric center-cropping (`object-fit: cover` math)—if your focal subject sits near a far edge, pre-crop first so edges are not trimmed.",
      "Upscaling tiny source images to 1920px cannot invent missing sharpness.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-aspect-padder": {
    slug: "image-aspect-padder",
    summary:
      "Fit any image cleanly inside 1:1, 16:9, or 4:5 bounds by adding solid background letterbox or pillarbox bars without cropping a single pixel.",
    whenToUse:
      "Essential when uploading wide screenshots into square carousels or tall artwork into 16:9 presentation slides intact.",
    steps: [
      "Upload an image.",
      "Choose Target Aspect Ratio and Padding Background Color.",
      "Download the uncropped padded PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, target aspect ratio, and hex background color.",
      "Output: Expanded PNG preserving 100% of original edges.",
    ],
    limitations: [
      "Pads outward using a single solid fill color rather than blurred backdrop mirrors.",
      "Transparent PNGs over opaque padding take on the selected hex fill.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-to-ascii-art": {
    slug: "image-to-ascii-art",
    summary:
      "Map grayscale pixel brightness from any uploaded image onto a classic density ramp (`@%#*+=-:. `) at customizable column width.",
    whenToUse:
      "Fun for terminal welcome banners, code-comment Easter eggs, or monospace typographic posters.",
    steps: [
      "Upload an image with clear contrast.",
      "Set Character Width (columns, accounting roughly for ~0.5 monospace aspect correction).",
      "Copy the generated monospace ASCII block.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image and character width count.",
      "Output: Monospace ASCII character art text block.",
    ],
    limitations: [
      "Assumes ~2:1 character cell height-to-width ratio in monospace fonts, so non-monospace display breaks aspect proportions.",
      "High-contrast logos convert much cleaner than crowded low-contrast photos.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-pixel-art-mosaic": {
    slug: "image-pixel-art-mosaic",
    summary:
      "Downsample images cleanly to crisp 16px, 32px, or 64px wide grids and upscale back with nearest-neighbor (`imageSmoothingEnabled = false`) pixel edges.",
    whenToUse:
      "Great for quick retro avatar icons, pixel-art prototypes, or mosaic pattern inspiration.",
    steps: [
      "Upload an image.",
      "Select Sprite Grid Width (px) (e.g., 16, 32, or 64 columns).",
      "Download the crisp nearest-neighbor upscaled PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image and grid width in pixels.",
      "Output: Crisp blocky pixel-art PNG download.",
    ],
    limitations: [
      "Direct grid resampling without custom color-palette quantization—continuous shading keeps full RGB tones per square tile.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-background-color-key": {
    slug: "image-background-color-key",
    summary:
      "Knock out solid white, chroma-green, or custom hex background colors to full alpha transparency using Euclidean RGB color-distance tolerance.",
    whenToUse:
      "Handy for removing flat solid studio backgrounds from signatures, scans, or simple product cutouts without server upload.",
    steps: [
      "Upload an image on a solid backdrop.",
      "Pick Target Background Color and adjust Color Tolerance (0–180).",
      "Download the transparent PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, key hex color, and Euclidean RGB tolerance.",
      "Output: Alpha-transparent PNG.",
    ],
    limitations: [
      "Matches global RGB color distance rather than semantic foreground segmentation—any foreground pixels matching the background color (e.g., white eyes on white paper) also turn transparent.",
      "Hard-edged pixel cutoff without edge feathering.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "image-color-replacer": {
    slug: "image-color-replacer",
    summary:
      "Swap every pixel within a configurable RGB tolerance of a source hex color to a new brand hex color across logos, diagrams, or icons.",
    whenToUse:
      "Quick way to recolor single-tone PNG icons or flat charts to match a new brand accent without redrawing vectors.",
    steps: [
      "Upload an image.",
      "Enter Source Color to Replace, New Target Color, and Tolerance.",
      "Download the recolored PNG.",
    ],
    inputsAndOutputs: [
      "Inputs: Local image, source hex color, target hex color, and tolerance.",
      "Output: Recolored PNG preserving original transparency.",
    ],
    limitations: [
      "Best on flat graphics and crisp icons; anti-aliased fringes outside Tolerance remain partially tinted with the original hue.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "base64-to-image-decoder": {
    slug: "base64-to-image-decoder",
    summary:
      "Decode pasted Base64 Data URLs (`data:image/...;base64,...`) or raw Base64 image strings back into validated downloadable image files.",
    whenToUse:
      "Useful when extracting inline images from email HTML, JSON payloads, or CSS stylesheets.",
    steps: [
      "Paste the Base64 string or full Data URL (or upload a file for round-trip checks).",
      "Run decoding to validate header signature and download the reconstructed image.",
    ],
    inputsAndOutputs: [
      "Input: Data URL or Base64 string.",
      "Outputs: Detected MIME format, decoded byte count, and downloadable image file.",
    ],
    limitations: [
      "Rejects corrupt Base64 padding or non-image payloads clearly.",
      "Large multi-megabyte Data URLs consume significant browser string/buffer memory.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "css-sprite-sheet-generator": {
    slug: "css-sprite-sheet-generator",
    summary:
      "Pack multiple uploaded icon images horizontally into a single PNG sprite sheet and generate matching CSS `background-position` coordinates.",
    whenToUse:
      "Handy for retro canvas games, legacy email icons, or bundling UI badges into one image request.",
    steps: [
      "Upload two or more icon PNG/SVG images.",
      "Set Icon Padding (px) between tiles.",
      "Download the combined sprite-sheet PNG and copy the generated CSS classes.",
    ],
    inputsAndOutputs: [
      "Inputs: Multiple image files and pixel padding.",
      "Outputs: Combined horizontal PNG sprite sheet plus ready-to-paste CSS `.sprite-*` classes.",
    ],
    limitations: [
      "Packs icons along a single horizontal strip using source heights rather than 2D bin-packing.",
      "Class names derive from uploaded filenames cleanly sanitized to CSS identifiers.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-tone-generator": {
    slug: "audio-tone-generator",
    summary:
      "Synthesize clean 16-bit PCM .WAV audio test signals (Sine, Square, Triangle, or Sawtooth) at exact frequency (Hz), duration, and amplitude.",
    whenToUse:
      "Useful for speaker phase checks, synth calibration, classroom acoustics demos, or A=440 Hz tuning references.",
    steps: [
      "Set Frequency (Hz), Duration (seconds), Waveform shape, and Amplitude (0.1–0.95).",
      "Generate and download the 44.1 kHz 16-bit mono PCM .wav file.",
    ],
    inputsAndOutputs: [
      "Inputs: Frequency in Hz, duration, waveform shape, and amplitude ceiling.",
      "Output: 44.1 kHz 16-bit PCM .wav file download.",
    ],
    limitations: [
      "Generates pure harmonic waveforms (Square/Sawtooth use clean non-bandlimited synthesis, which can exhibit crisp aliasing at very high ultrasonic frequencies).",
      "Lower speaker volume before testing high-amplitude high frequencies.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-trimmer-cutter": {
    slug: "audio-trimmer-cutter",
    summary:
      "Trim uncompressed 16-bit PCM .WAV files cleanly between exact Start and End seconds without lossy MP3/AAC re-encoding.",
    whenToUse:
      "Great for cutting intros/outros off field recordings, sample packs, or voice memos cleanly.",
    steps: [
      "Upload an uncompressed PCM .wav file.",
      "Enter Start Time (seconds) and End Time (seconds).",
      "Download the trimmed .wav segment.",
    ],
    inputsAndOutputs: [
      "Inputs: 16-bit PCM .wav file and start/end bounds in seconds.",
      "Outputs: Trimmed sample duration metrics and lossless .wav download.",
    ],
    limitations: [
      "Supports standard 16-bit uncompressed PCM RIFF .wav files (8-bit/24-bit/float32 or MP3-wrapped WAVs are flagged cleanly).",
      "Start time must be strictly less than both End time and total clip duration.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-gain-normalizer": {
    slug: "audio-gain-normalizer",
    summary:
      "Measure peak amplitude inside a 16-bit PCM .WAV file and apply uniform linear gain scaling to hit -0.1 dBFS, -1 dBFS, or -3 dBFS cleanly.",
    whenToUse: "Helpful for boosting quiet voice recordings evenly without clipping peaks.",
    steps: [
      "Upload a 16-bit PCM .wav audio file.",
      "Choose Target Peak Ceiling (-0.1 dBFS, -1 dBFS, or -3 dBFS).",
      "Inspect applied dB gain boost and download the normalized .wav.",
    ],
    inputsAndOutputs: [
      "Inputs: 16-bit PCM .wav file and peak ceiling selector.",
      "Outputs: Original Peak dBFS, applied gain dB, and normalized .wav file.",
    ],
    limitations: [
      "Peak normalization scales every sample by a constant gain factor rather than applying dynamic compression or LUFS loudness leveling—a single sharp click limits overall boost.",
      "Requires 16-bit PCM .wav files.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-fade-editor": {
    slug: "audio-fade-editor",
    summary:
      "Apply smooth linear fade-in and fade-out amplitude ramps (in seconds) to the beginning and end of any 16-bit PCM .WAV track.",
    whenToUse:
      "Eliminates sudden start/end clicks on sample loops, podcast bumper tracks, and trimmed voice cues.",
    steps: [
      "Upload a 16-bit PCM .wav file.",
      "Specify Fade-In Duration (s) and Fade-Out Duration (s).",
      "Download the smoothly ramped .wav output.",
    ],
    inputsAndOutputs: [
      "Inputs: 16-bit PCM .wav file plus fade-in/out lengths in seconds.",
      "Output: Faded 16-bit PCM .wav file.",
    ],
    limitations: [
      "If Fade-In + Fade-Out exceeds total file length, overlapping ramps interact sequentially cleanly without exceeding 100% scaling.",
      "Supports standard 16-bit uncompressed PCM .wav format.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-speed-resampler": {
    slug: "audio-speed-resampler",
    summary:
      "Stretch or compress playback speed (0.5x to 2.0x) of a 16-bit PCM .WAV recording via linear sample interpolation (changing speed and pitch proportionally, like tape speed).",
    whenToUse:
      "Great for classic tape-style half-speed slowdown checks, pitched sound design, or quick time-scaled loops.",
    steps: [
      "Upload a 16-bit PCM .wav file.",
      "Set Speed Factor (0.5–2.0x).",
      "Download the resampled .wav track.",
    ],
    inputsAndOutputs: [
      "Inputs: 16-bit PCM .wav file and speed multiplier.",
      "Output: Resampled 16-bit PCM .wav retaining original header sample rate.",
    ],
    limitations: [
      "Simple time-domain resampling shifts pitch proportionally alongside tempo (2.0x plays an octave higher) rather than performing FFT phase-vocoder pitch preservation.",
      "Supports 16-bit uncompressed PCM .wav files.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-stereo-mono-converter": {
    slug: "audio-stereo-mono-converter",
    summary:
      "Downmix 2-channel stereo PCM .WAV recordings to mono (50% Left + 50% Right) to cut file size in half—or convert mono recordings into 2-channel dual-mono stereo.",
    whenToUse:
      "Ideal when voice tracks were recorded on a single stereo channel or when shrinking uncompressed WAV speech files for web use.",
    steps: [
      "Upload a mono or stereo 16-bit PCM .wav file.",
      "Run conversion (automatically detects 2->1 downmix or 1->2 expansion) and download the converted .wav.",
    ],
    inputsAndOutputs: [
      "Input: Mono or stereo 16-bit PCM .wav file.",
      "Output: Opposite channel-count .wav file with byte-size comparison.",
    ],
    limitations: [
      "Out-of-phase L/R stereo signals can partially cancel during mono summation.",
      "Supports 1- or 2-channel 16-bit PCM .wav inputs.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-reverse": {
    slug: "audio-reverse",
    summary:
      "Reverse every PCM audio sample frame cleanly from end to start inside a 16-bit .WAV file without decoding artifacts.",
    whenToUse:
      "Useful for reverse cymbal swells, creative foley effects, and audio engineering phase checks.",
    steps: [
      "Upload a 16-bit PCM .wav file.",
      "Run the frame reverser and download the backwards .wav track.",
    ],
    inputsAndOutputs: [
      "Input: 16-bit PCM .wav file.",
      "Output: Frame-reversed .wav retaining sample rate and channel count.",
    ],
    limitations: [
      "Reverses uncompressed 16-bit PCM .wav frames in browser memory—long multi-minute WAV files consume proportional RAM.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-merge-concat": {
    slug: "audio-merge-concat",
    summary:
      "Concatenate two or more 16-bit PCM .WAV audio clips back-to-back into a single seamless recording.",
    whenToUse:
      "Convenient for joining recorded voice segments, stitched sound effects, or practice takes cleanly.",
    steps: [
      "Upload two or more 16-bit PCM .wav files sharing the same sample rate and channel layout.",
      "Run concatenation and download the combined .wav recording.",
    ],
    inputsAndOutputs: [
      "Input: Multiple matching-format 16-bit PCM .wav files.",
      "Outputs: Total duration readout and merged .wav download.",
    ],
    limitations: [
      "All uploaded clips must match sample rate (e.g., 44100 Hz) and channel count (mono or stereo)—mismatched formats report a clear error rather than distorting speed.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-waveform-inspector": {
    slug: "audio-waveform-inspector",
    summary:
      "Analyze a 16-bit PCM .WAV file for sample rate, channel count, duration, Peak dBFS, RMS loudness dBFS, and render a visual SVG amplitude waveform.",
    whenToUse:
      "Quick way to check clipping headroom and verify sample rate specs before importing audio assets.",
    steps: [
      "Upload a 16-bit PCM .wav clip.",
      "Inspect Peak dBFS, RMS dBFS, duration metrics, and the SVG envelope preview.",
    ],
    inputsAndOutputs: [
      "Input: 16-bit PCM .wav file.",
      "Outputs: Format & loudness metrics plus SVG min/max amplitude envelope chart.",
    ],
    limitations: [
      "Computes unweighted RMS and sample-peak dBFS rather than broadcast ITU-R BS.1770 K-weighted LUFS true-peak metering.",
      "Supports 16-bit PCM .wav inputs.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-silence-detector": {
    slug: "audio-silence-detector",
    summary:
      "Scan leading and trailing audio frames below a configurable dBFS silence threshold and strip dead air cleanly from PCM .WAV recordings.",
    whenToUse:
      "Saves tedious manual trimming on batch voice prompts, sound effect samples, and spoken flashcards.",
    steps: [
      "Upload a 16-bit PCM .wav file.",
      "Set Silence Threshold (e.g., -45 dBFS).",
      "Inspect trimmed seconds removed and download the tighter .wav clip.",
    ],
    inputsAndOutputs: [
      "Inputs: 16-bit PCM .wav file and dBFS cutoff threshold.",
      "Outputs: Trimmed duration metrics and cleaned .wav download.",
    ],
    limitations: [
      "Trims leading and trailing silence only—mid-clip pauses stay intact to preserve natural speech pacing.",
      "Very noisy microphone floors above the chosen threshold may prevent trimming.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "audio-noise-generator": {
    slug: "audio-noise-generator",
    summary:
      "Synthesize clean White (flat spectrum), Pink (1/f -3 dB/octave), or Brownian (-6 dB/octave warm rumble) calibration/focus noise as 16-bit PCM .WAV files.",
    whenToUse:
      "Great for room acoustic testing, speaker break-in, tinnitus masking, or offline focus background loops.",
    steps: [
      "Pick Noise Color (White, Pink, or Brown) and Duration (seconds).",
      "Generate and download the 44.1 kHz mono .wav track.",
    ],
    inputsAndOutputs: [
      "Inputs: Noise color selector and duration in seconds.",
      "Output: Synthesized 16-bit PCM .wav file.",
    ],
    limitations: [
      "Generates raw unlooped noise buffers sized directly in browser RAM—keep duration reasonable (e.g., 5–60 seconds) and loop in your media player.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "bpm-metronome-click-track": {
    slug: "bpm-metronome-click-track",
    summary:
      "Generate a precise sample-accurate .WAV click track at any BPM tempo, beats per bar, and bar count with accented beat-1 downbeat pips.",
    whenToUse:
      "Handy for musicians exporting steady tempo guides into mobile DAWs or video editors without drift.",
    steps: [
      "Set Tempo (BPM), Beats Per Bar (e.g., 4), and Number of Bars.",
      "Generate and download the synced 16-bit PCM .wav click track.",
    ],
    inputsAndOutputs: [
      "Inputs: BPM, time signature numerator, and bar count.",
      "Output: Sample-timed 44.1 kHz .wav audio click track.",
    ],
    limitations: [
      "Uses fixed 1/4-note beat accents (beat 1 pitched higher) rather than compound subdivisions or swing templates.",
      "Total track length caps safely within browser WAV memory limits.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "video-frame-snapshot": {
    slug: "video-frame-snapshot",
    summary:
      "Seek any browser-playable MP4, WebM, or MOV video to an exact timestamp in seconds locally and capture a crisp native-resolution PNG still frame.",
    whenToUse:
      "Faster and sharper than full-screen print-screen grabs when pulling thumbnail stills or bug-report screenshots from local recordings.",
    steps: [
      "Upload a browser-supported local video file.",
      "Enter the exact Timestamp (seconds) to seek to.",
      "Download the captured native-resolution PNG frame.",
    ],
    inputsAndOutputs: [
      "Inputs: Video file (MP4/WebM/MOV) and timestamp in seconds.",
      "Output: Native-dimension PNG screenshot download.",
    ],
    limitations: [
      "Relies on your current browser's built-in video codecs—exotic MKV/HEVC/ProRes containers unsupported by your browser cannot decode.",
      "Seeking precision follows browser keyframe/decode seeking behavior.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "video-metadata-inspector": {
    slug: "video-metadata-inspector",
    summary:
      "Inspect local video width/height pixels, aspect ratio, playback duration, estimated overall bitrate, and leading binary container magic bytes locally.",
    whenToUse:
      "Quickly check whether an exported video meets 1080p/4K delivery specs or confirm its true container format (ISO MP4 ftyp vs WebM EBML) without external ffprobe.",
    steps: [
      "Upload a local video file.",
      "Review decoded videoWidth, videoHeight, duration, average Mbps bitrate, and binary header bytes.",
    ],
    inputsAndOutputs: [
      "Input: Local video file.",
      "Outputs: Resolution, aspect ratio, duration, bitrate estimate, and magic-byte container readout.",
    ],
    limitations: [
      "Reports container-level metadata and estimated average file bitrate rather than deep audio/video codec profile bitstreams (CRF, B-frames, color matrix).",
      "Requires browser HTMLVideoElement codec support to read dimensions and duration.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "video-contact-sheet": {
    slug: "video-contact-sheet",
    summary:
      "Automatically seek 6 evenly spaced intervals across a local video and stitch thumbnail frames with timestamp labels into a single 3x2 PNG storyboard.",
    whenToUse:
      "Great for reviewing B-roll clips, QA screencast summaries, or archiving visual previews alongside video folders.",
    steps: [
      "Upload a browser-playable local video.",
      "Wait briefly while the browser seeks 6 frames sequentially across the clip and download the 3x2 PNG storyboard.",
    ],
    inputsAndOutputs: [
      "Input: Local playable video file.",
      "Output: Composite 3x2 PNG contact sheet labeled with frame timestamps.",
    ],
    limitations: [
      "Long high-bitrate 4K videos may take several seconds to decode 6 sequential keyframes locally; playback codecs must be supported by your browser.",
      "Fixed 3x2 grid (6 thumbnails).",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
  "subtitle-srt-vtt-converter": {
    slug: "subtitle-srt-vtt-converter",
    summary:
      "Convert between SubRip (.srt) and WebVTT (.vtt) subtitle formats while optionally shifting every cue timestamp forward or backward by ±milliseconds.",
    whenToUse:
      "Fixes out-of-sync captions immediately or prepares .srt captions as browser-ready WEBVTT tracks for HTML5 <video> players.",
    steps: [
      "Paste SRT or WebVTT caption content into SRT or WebVTT Content.",
      "Choose Output Format (WebVTT or SRT) and enter optional Time Shift (+/- ms).",
      "Copy or download the converted and resynced subtitle file.",
    ],
    inputsAndOutputs: [
      "Inputs: Subtitle text, target format, and signed millisecond offset.",
      "Outputs: Cue count metrics plus downloadable .vtt or .srt subtitle file.",
    ],
    limitations: [
      "Negative time shifts clamp timestamps cleanly at 00:00:00.000 rather than writing negative times.",
      "Preserves cue text while stripping proprietary ASS/SSA inline positioning styling.",
    ],
    privacyNote: MEDIA_PRIVACY,
  },
};
