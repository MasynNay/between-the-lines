# Privacy and product boundaries

The public demonstration at `btl.masynnay.com/demo/` has two modes.

**Bring your own document:** Visitors can import a PDF containing selectable text or a plain text file. The parsing library (Mozilla PDF.js 4.10.38) is bundled into the published static site by GitHub Actions; no third-party CDN scripts are used in the visitor's browser. The file and extracted prose are kept in the current tab's memory, **not stored in a database or sent to a server**. Refreshing or closing the tab discards it. Literal source search, exact source-page navigation, and spoiler-aware reading sections operate on that text. Readers can also save up to 120 in-memory Story Atlas annotations per document, under Events, Places, Objects, or Relationships: every 12–420-character quotation must be an exact substring of the currently unlocked source page. A label is supplied by the reader, not verified by the browser. Annotations beyond a lowered reading boundary are hidden again, and all such annotations are discarded on document removal, reset, refresh, or tab closure. Visitors can remove an imported document, cancel an in-flight import, or reset the demo to release all imported documents from the current session. Name suggestions are conservatively labeled as **unverified**. Browser import accepts files up to 40 MB, PDFs of at most 800 pages, and no more than 8 MiB of extracted text; image-only PDFs need OCR and are rejected. These limits reduce accidental browser memory exhaustion, but are not a guarantee that arbitrary malformed PDFs cannot cause performance problems. Scanned PDFs requiring OCR are not supported.

**Optional original examples:** The Last Crossing provides an interactive comparison case. Two other short original stories demonstrate curated questions, chronological relationship evidence, and spoiler-aware character visibility. Those authored sample explanations are **not** produced by a live AI model.

The public website does not host accounts, private imports, Ollama, the full Between the Lines backend, or AI-generated comprehension. It does not connect to Aang, Korra, or the user's home network. It has a restrictive Content Security Policy that prevents the page from making network API requests. The only runtime assets are static files from the site's own origin.

The theme and progress of the authored sample stories are remembered in browser localStorage; imported document text, PDF bytes, and Story Atlas note labels/quotations are not persisted. A document may remain in tab memory until removed, reset, or reloaded; closing the tab is not a substitute for using a trusted device. The server hosting the static website may still log ordinary site requests, as with other web hosting. For privacy-sensitive PDFs, visitors should only use devices they trust.

This is a browser-only functional version of selected user interactions, **not the same full backend or an AI-quality benchmark**. Full public AI analysis would require an isolated cloud backend with authentication, strict resource budgets, content controls, and security review. Do not open the home Docker server to public traffic.

## C117 real-browser verification

The deployment workflow now tests the bundled PDF.js parser and web worker in Chromium with a synthetic, two-page PDF generated in memory. It checks spoiler-aware source navigation, removing imports, rejecting empty-scanned PDFs, and the absence of off-origin network requests or stored prose. This covers the locally hosted production assets in CI, **not** independent public-domain HTTPS verification or a human audit of the private Ollama research engine.

## Comparisons and revisions

The case and uploaded documents use the same tab-only comparison tools. Titles, selected quotes, text offsets, revision notes and judgments stay in memory. The public site does not put imported document IDs or reading positions into local storage. The sample link uses a fixed fragment with no reader data.

Removing a category note leaves separately saved comparisons intact. Delete the comparison to remove both quoted passages from that record and its revision history. A reading rewind hides later notes and revisions while keeping them in this open tab. To clear all research for a document, remove the book, refresh or reset. A reading boundary is a convenience for readers, not an access control on the original file.
