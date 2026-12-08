'use strict';
// Public browser-only Story Atlas. User labels a passage; the engine verifies
// that the quotation exists on the selected, unlocked source page. It NEVER
// classifies story facts or makes claims about what the passage establishes.
(function (root) {
  const categories = Object.freeze(['Event','Place','Object','Relationship']);
  const categorySet = new Set(categories);
  const MAX_ITEMS = 120;
  const MAX_LABEL = 90;
  const MIN_QUOTE = 12;
  const MAX_QUOTE = 420;
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function boundary(book, section) {
    if (!book || book.local !== true || !Array.isArray(book.chapters) ||
        !Number.isInteger(section) || section < 1 || section > book.chapters.length)
      throw Error('Choose a valid imported document and reading section.');
    const page = book.chapters[section-1]?.toPage;
    if (!Number.isInteger(page) || page < 1 || page > book.pages.length)
      throw Error('The source page boundary is unavailable.');
    return page;
  }
  function visible(book, section, category) {
    const max = boundary(book, section);
    if (category !== undefined && !categorySet.has(category)) return [];
    return (Array.isArray(book.atlas) ? book.atlas : [])
      .filter(e => Number.isInteger(e.page) && e.page >= 1 && e.page <= max &&
        (category === undefined || e.category === category))
      .slice().sort((a,b) => a.page-b.page || a.id.localeCompare(b.id));
  }
  function add(book, section, input) {
    const max = boundary(book, section);
    if (!input || typeof input !== 'object') throw Error('Add a source passage first.');
    const page = Number(input.page);
    if (!Number.isInteger(page) || page < 1 || page > max)
      throw Error('That source page is beyond your current reading point.');
    const category = String(input.category || '');
    if (!categorySet.has(category)) throw Error('Choose a Story Atlas category.');
    const label = String(input.label || '').trim();
    if (!label || label.length > MAX_LABEL)
      throw Error('Use a short label of 1–90 characters.');
    const quote = String(input.quote || '').trim();
    if (quote.length < MIN_QUOTE || quote.length > MAX_QUOTE)
      throw Error('Select or paste an exact quotation of 12–420 characters.');
    const text = book.pages[page-1]?.text;
    if (typeof text !== 'string' || !text.includes(quote))
      throw Error('Quotation not found on this page. Copy the exact wording from the source reader.');
    if (!Array.isArray(book.atlas)) book.atlas = [];
    if (book.atlas.length >= MAX_ITEMS)
      throw Error('This document has reached the 120-note limit. Remove a note to add another.');
    if (book.atlas.some(e => e.page === page && e.category === category && e.quote === quote))
      throw Error('You already saved that quotation in this category.');
    // Sequential, per-document ID. User prose never enters storage or a URL.
    book.atlasSerial = Number.isSafeInteger(book.atlasSerial) && book.atlasSerial > 0 ? book.atlasSerial + 1 : 1;
    const item = {id:'atlas-'+book.atlasSerial, page, category, label, quote};
    book.atlas.push(item);
    return item;
  }
  function remove(book, id) {
    if (!book || book.local !== true || !Array.isArray(book.atlas)) return false;
    const i = book.atlas.findIndex(e => e.id === id);
    if (i === -1) return false;
    book.atlas.splice(i,1);
    return true;
  }
  root.BTL_STORY_ATLAS = Object.freeze({categories,visible,add,remove});
})(typeof window !== 'undefined' ? window : globalThis);
