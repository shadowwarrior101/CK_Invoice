// Wording that depends on the trade terms: total label and offer validity.
// Loaded by index.html as a plain <script> (defines globals) and by the node
// tests via module.exports.
(function (root) {
  const INCOTERMS = ['EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP', 'DAT'];

  // "CPT - Carriage Paid To" -> "TOTAL CPT VALUE". Falls back to "NET PAYABLE"
  // when the field doesn't start with an Incoterm, or when the total includes
  // GST and so is no longer the plain FOB/CPT/... value of the goods.
  function totalLabel(inco, hasGST) {
    const code = (String(inco || '').trim().toUpperCase().match(/^[A-Z]+/) || [''])[0];
    return !hasGST && INCOTERMS.includes(code) ? 'TOTAL ' + code + ' VALUE' : 'NET PAYABLE';
  }

  // "VALID FOR 15 DAYS, UNTIL 12.01.2027" from a day count and the document's
  // ISO date. '' unless days is a whole number from 1 to 999. Worked out in UTC
  // so clock changes can't shift the end date.
  function validityText(days, isoDate) {
    const s = String(days == null ? '' : days).trim();
    if (!/^\d{1,3}$/.test(s) || +s < 1) return '';
    const text = 'VALID FOR ' + +s + (+s === 1 ? ' DAY' : ' DAYS');
    const m = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return text;
    const [y, mo, d] = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + +s)).toISOString().slice(0, 10).split('-');
    return text + ', UNTIL ' + d + '.' + mo + '.' + y;
  }

  root.totalLabel = totalLabel;
  root.validityText = validityText;
  if (typeof module !== 'undefined' && module.exports) module.exports = { totalLabel, validityText };
})(typeof window !== 'undefined' ? window : globalThis);
