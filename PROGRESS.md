# PROGRESS

## 2026-09-29 — Ported seal toggle, proforma invoice and weighing unit from micbac-invoice

**Done** (one commit each)
- Proforma invoice: Invoice Type select on step 1. Proforma prints "PROFORMA INVOICE" title/footer, no packing list, logged to the Sheet as `docType: proforma`; button label and email subject/body follow the type.
- "Include seal & signature" checkbox (beside the document-type bar) for invoice, quotation and letterhead. Off → blank box the same size as the signature image (648×220) so it can be stamped/signed by hand.
- Quotation weighing unit dropdown (MT / KGS / LBS) on the Goods step. Applies to weights only: goods-table Gross Wt header, Quotation Details gross/net labels, and those weights in the file. Qty is always MT and rate always RATE/MT. Invoice weights stay KGS. Legacy drafts with free-text units are mapped onto the dropdown.
- Top button renamed "Commercial Invoice" → "Invoice" (the type is chosen on step 1).

**Decisions / deviations**
- Scope of this first session was the three features only; the micbac bug fixes were ported in the next session (below). The dead-code cleanup was NOT ported.
- `buildDoc` (jsPDF) is still uncalled dead code here; jsPDF itself is still needed by the payment receipt, so the scripts stay.
- Proformas share the invoice numbering sequence (as before this change).
- The seal toggle does not affect the Payment Receipt (jsPDF, has no signature image).

**Open / next** — the micbac bug audit is ported below.

## 2026-09-29 — Ported the micbac bug audit (one commit each)

**Done** (92 browser checks + 12 unit tests pass)
- Amount in words → `js/amount-words.js` (lakh/crore for INR; was "undefined HUNDRED THOUSAND" from 2,000,000). Qty totals → `js/quantities.js` (no float noise, totalled per unit). Both unit-tested: `node --test`.
- Escaped user/Sheet data in the document builders, step-4 summary, goods table, Records table (currency, ids) and named-draft list.
- Ports: drafts, Sheet records **and the address book** all nested "INCCU — …" into the port on each reload; now matched by label (repairs existing data). Empty record port clears the picker instead of keeping the previous one.
- Letter: placeholder no longer printed, empty letter can't be downloaded; letter fields now saved in drafts (body sanitised on restore); date dd.mm.yyyy.
- Records: no duplicate Sheet row per re-download (FNV fingerprint in localStorage `ck_saved_fp`).
- Numbering: separate series `CKLLP/` invoice, `CKLLP/PI/` proforma, `CKLLP/QT/` quotation; new FY restarts at 001; Clone asks the Sheet; numbers upper-cased.
- Quotation: cleared Tolerance stays cleared. Named consignee prints its own name/address (tax code moved under notify party); addresses keep line breaks.
- Progress-bar jumps validate skipped steps. Preview shows the packing list. Email Draft opens one window with an "Open Gmail draft" toolbar link (second popup was blocked).
- `todayISO()` local-time helper (toISOString is UTC).

**Decisions / deviations**
- Invoice numbering with nothing to continue from still defaults to `CKLLP/007/26-27` (previous hard-coded value); other series and other FYs start at 001.
- Already there in CK, so not needed: Agent/Distributor printing, hiding notify address for "to the order", preview "undefined" guard, records-table port escaping.
- Duplicate-record guard is per browser; a different device can still add a row (would need a server-side upsert in Code.gs + redeploy).
- First re-download of each already-saved doc after deploy adds one more row (fingerprint shape changed).
- Not ported: dead-code cleanup (`buildDoc` still unused; jsPDF still needed for the payment receipt).

**Open / next**
- Invoice RATE column always says "/MT", even for rows in another unit (e.g. BAGS).


## 2026-11-25 — Free-text container type, optional PI/LC fields

**Done**
- Container Type is a free-text input with the old four values as datalist suggestions.
- Optional Proforma Invoice No./Dated, LC Number/Date, LC Issuing Bank on step 1. Only filled fields print (invoice + packing list ship grid, after Payment Terms); saved in drafts/records.

**Decisions / deviations**
- Not added to the Quotation. Also added to the unused jsPDF `buildDoc` so it stays consistent if revived.
- Rebased onto the ported micbac fixes; verified in the browser before the rebase, syntax-checked after (local server preview was not available).

## 2026-11-25 — Invoice/packing list/quotation always print on one A4 page

- Long addresses + PI/LC rows pushed the footer onto an almost-blank page 2. Each sheet's content is now wrapped in `.fit`; `ckFit()` (in the generated document) shrinks it with CSS `zoom` until it fits 297mm minus padding. Runs on load, fonts ready, invoice/packing toggle and `beforeprint`. Short documents are untouched (zoom 1).
- Checked in the browser: the SENA invoice fits at ~96%; a 12-row invoice fits at ~58%, still full width. Not checked: an actual print dialog (Chrome/Safari) and Firefox (needs ≥126 for `zoom`).

## 2026-11-25 — Bank account selector (DBS / YES Bank), as in micbac-invoice

- `BANK_INFO` → `BANKS` map + "Bank Account" select above the bank preview on step 1. Chosen account prints in the invoice/packing list Payment Details (and the unused jsPDF `buildDoc`). Saved in drafts/records; drafts without it load as DBS.
- YES Bank (Uditnagar): A/C 008127000000363, IFSC YESB0000081, SWIFT YESBINBBCHN. DBS stays the default.
- A filled LC Number locks the bank to YES Bank (select disabled + note); `selectedBank()` also enforces it, so the document can't print DBS with an LC. Clearing the LC unlocks the select but leaves it on YES Bank.

## 2026-11-28 — Freight/charge rows; net & gross weight on the invoice

**Done**
- "＋ Add Freight / Charge" adds a charge row (`charge:true`): no HS/unit/qty/bags/gross wt. Amount = rate/MT × goods tonnage when a rate is given (freight $20/MT × 78 MT = $1,560), else a typed lump sum. Charge rows are excluded from tonnage/QTY TOTAL and from the packing list (packing SR renumbered). Same rendering on the quotation.
- Line maths moved to `js/line-items.js` (`lineAmount`, `goodsQty`, `linesTotal`), unit-tested (`tests/line-items.test.js`, 18 tests pass in total).
- Form row amounts now refresh live (they were fixed at render), so a per-MT charge follows goods qty changes.
- Invoice strip under the items now matches the hand-edited CKLLP/022 invoice: NET WEIGHT, GROSS WEIGHT (from step 4, shown when filled), MARKING (only when filled), PACKING. QTY TOTAL removed from the invoice strip (still on the quotation).

**Not done / notes**
- Unused jsPDF `buildDoc` still assumes every row has a unit/qty; would throw on a charge row if ever revived.
- The edited invoice also relabelled NET PAYABLE as "TOTAL CPT VALUE"; not changed (not requested).

## 2026-12-28 — Printed sheets fill the A4 width; end-to-end PDF check

- The centred flex `.stage` made its children shrink to their content, so zoomed sheets printed narrower than the page (white bands at the sides; ~78% wide with 12 rows) although `ckFit()` measured them at 210mm. `.stage` is now `display:block` in print.
- Checked in headless Chromium with real PDF output: PI/LC filled and blank, LC bank lock, freight per MT and lump sum, 1–12 rows, proforma, quotation, preview, draft round trip. Invoice + packing list = 2 pages (one each), proforma and quotation = 1.
- Still unchecked: Safari and Firefox print.

## 2026-12-28 — Total label follows the Incoterm; validity on quotation and proforma

- Invoice/proforma total reads "TOTAL <code> VALUE" from the code at the start of Inco Terms (`totalLabel` in `js/doc-terms.js`). Stays NET PAYABLE when there is no Incoterm code or when GST is added. The quotation keeps "TOTAL IN <currency>". Suggestions now include FAS, CPT, CIP, DPU.
- Optional "Validity (days)" on step 1, shown for quotation and proforma only. Prints "VALID FOR 15 DAYS, UNTIL 12.01.2027", worked out from the document date, so a clone gets a new end date. Whole days 1–999; anything else prints nothing and the form says so.
- `validDays` is left out of draft data when blank so already-saved records keep their fingerprint (no duplicate Sheet rows).
- Quotation price term reads "PRICES ARE SUBJECT TO CHANGE AFTER THE VALIDITY DATE" when validity is filled, "WITHOUT PRIOR NOTICE" when blank.
- 22 unit tests plus headless Chromium PDF checks pass; each document still fits one page. The unused jsPDF `buildDoc` was not updated.

## 2026-12-28 — PI/LC fields on the quotation

- The optional PI/LC fields from step 1 now print on the quotation too (after Payment Terms, only filled ones), same as the invoice.

## 2026-12-28 — Validity required on quotation and proforma

- "Validity (days)" must be a whole number 1–999 on both; Next, progress-bar jumps and Download all stop at step 1 without it (old drafts have none, and switching document type on the last step skips the Next checks). Still hidden and not needed on a commercial invoice. PI/LC fields stay optional.
