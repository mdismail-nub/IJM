# Search Console setup — IJM (ijmtools.vercel.app)

Muse has no authorized Search Console access for this site, so nothing here was
done inside Search Console. Follow these steps as the site owner. Do not share
passwords or verification codes with anyone — including Muse — to do this.

## 1. Add the property

1. Go to https://search.google.com/search-console and sign in with the Google
   account that owns the site.
2. Click **Add property** and choose **URL prefix** (not Domain — the site
   lives on a `vercel.app` subdomain, so DNS verification of the root domain
   is not available to you).
3. Enter exactly:

   ```
   https://ijmtools.vercel.app/
   ```

## 2. Verify ownership

Pick one method. The HTML-tag method is the most reliable for this site:

### Option A — HTML tag (recommended)

1. In Search Console, choose the **HTML tag** verification method. It gives
   you a meta tag like:

   ```html
   <meta name="google-site-verification" content="PASTE_THE_CODE_HERE" />
   ```

2. That tag goes in `src/routes/__root.tsx`, in the `head()` meta array,
   next to the other meta entries. It needs a deploy to go live (push the
   change, let Vercel deploy it), then click **Verify** in Search Console.
3. Leave the tag in place afterwards — removing it unverifies the property.

### Option B — HTML file

1. Download the verification file Search Console offers (named like
   `google1234567890abcdef.html`).
2. Put it in the repo's `public/` folder, commit, and deploy.
3. Check it loads at `https://ijmtools.vercel.app/google1234567890abcdef.html`,
   then click **Verify**.

## 3. Submit the sitemap

1. In Search Console, open **Sitemaps** in the left menu.
2. Enter the sitemap URL (domain is already filled in):

   ```
   sitemap.xml
   ```

   Full URL: `https://ijmtools.vercel.app/sitemap.xml`

3. Submit. It should report **559 discovered URLs** (549 tool pages + 10
   index/category pages). If the count differs, something changed in the tool
   registry since this doc was written — the sitemap is generated from the
   live registry, so it cannot go stale on its own.

## 4. Ask Google to recrawl the key pages

Open **URL Inspection** and check these, clicking **Request indexing** for
each after a deploy that changes them:

- `https://ijmtools.vercel.app/`
- `https://ijmtools.vercel.app/tools`
- `https://ijmtools.vercel.app/tools/merge-pdfs` (representative tool page)
- `https://ijmtools.vercel.app/file-tools` (representative category page)

## 5. What to watch weekly

- **Performance → Search results**: which queries and pages actually get
  impressions and clicks. This is the only real source for keyword decisions
  — the phrases in `docs/seo-tool-map.md` are hypotheses until this data
  exists.
- **Indexing → Pages**: look for "Crawled - currently not indexed" and
  "Discovered - currently not indexed". A new 549-page site takes weeks to
  get fully crawled; a flat or slowly rising indexed count is normal early on.
- **Soft 404s**: after the `seo/technical-fixes` branch is merged, unknown
  tool URLs now return a real HTTP 404, so mistyped URLs will stop appearing
  as soft 404s once Google recrawls them. No action needed beyond waiting.
- **Experience → Core Web Vitals**: real-user field data, once enough traffic
  exists. Do not treat lab scores as the same thing.

## 6. Bing (optional, same sitemap)

Bing Webmaster Tools (https://www.bing.com/webmasters) accepts the same
URL-prefix property and the same sitemap URL. It can also import the property
directly from Search Console if you prefer one verification step.

## What this does not promise

Search Console submission does not guarantee indexing, ranking, or traffic,
and no step here can make any page rank on page one. It only makes the site
visible to Google and shows what Google actually does with it.
