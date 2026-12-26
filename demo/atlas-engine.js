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
      .filter(e => Number.isInteger(e.page) && e.page >= 1 && e.page <= max && e.section <= section && validAnchor(book,e) &&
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
    const start = input.start ?? text.indexOf(quote);
    if (!Number.isSafeInteger(start) || start<0 || text.slice(start,start+quote.length)!==quote)
      throw Error('Select the exact occurrence again.');
    if (input.start == null && text.indexOf(quote,start+1)!==-1)
      throw Error('This wording occurs twice or more. Highlight the exact occurrence above and choose Use highlighted passage.');
    if (!Array.isArray(book.atlas)) book.atlas = [];
    if (book.atlas.length >= MAX_ITEMS)
      throw Error('This document has reached the 120-note limit. Remove a note to add another.');
    if (book.atlas.some(e => e.page === page && e.start === start && e.category === category && e.quote === quote))
      throw Error('You already saved that quotation in this category.');
    // Sequential, per-document ID. User prose never enters storage or a URL.
    book.atlasSerial = Number.isSafeInteger(book.atlasSerial) && book.atlasSerial > 0 ? book.atlasSerial + 1 : 1;
    const item = {id:'atlas-'+book.atlasSerial, page, category, label, quote, start, section};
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
  // Keep a snapshot of each source so removing its category label doesn't
  // silently delete a separate comparison or change the selected occurrence.
  function validAnchor(book,a) {
    return !!a && Number.isSafeInteger(a.page) && a.page>0 && Number.isSafeInteger(a.start) &&
      a.start>=0 && typeof a.quote==='string' && a.quote.length>=MIN_QUOTE &&
      a.quote.length<=MAX_QUOTE && book.pages[a.page-1]?.text.slice(a.start,a.start+a.quote.length)===a.quote;
  }
  const position = a => [a.page,a.start,a.quote.length].join('/');
  const key = (a,b) => [position(a),position(b)].sort().join('|');
  const judgments = Object.freeze({unclear:'Still unsure',agree:'Accounts agree',conflict:'Accounts conflict',distinct:'Different events'});
  function review(section, input) {
    if (!own(judgments,input.judgment)) throw Error('Choose how these passages relate.');
    if (typeof input.title!=='string' || !input.title.trim() || input.title.length>90)
      throw Error('Give the comparison a title of 1–90 characters.');
    if (typeof input.note!=='string' || input.note.length>800) throw Error('Keep your note within 800 characters.');
    return {section, title:input.title.trim(), note:input.note.trim(), judgment:input.judgment};
  }
  function comparisons(book,section) {
    const max=boundary(book,section);
    const result=[];
    for (const pair of book.comparisons||[]) {
      if (!pair.sources.every(a=>a.page<=max && validAnchor(book,a))) continue;
      const history=pair.history.filter(r=>r.section<=section).map(r=>({...r}));
      if (!history.length) continue;
      result.push({id:pair.id,sources:pair.sources.map(a=>({...a})),history,...history.at(-1),revision:history.length});
    }
    return result.sort((a,b)=>b.section-a.section || b.id-a.id);
  }
  function save(book,section,input) {
    const entries=visible(book,section);
    const sources=[input.first,input.second].map(id=>{
      const entry=entries.find(e=>e.id===id);
      if (!entry) throw Error('Select two available Story Atlas passages.');
      const {page,start,quote}=entry;
      return {page,start,quote};
    });
    if (position(sources[0])===position(sources[1])) throw Error('Select two different passages.');
    const first=review(section,input);
    const pairs=book.comparisons ||= [];
    if (pairs.length>=60) throw Error('Remove a comparison before adding another. Limit 60 per book.');
    if (pairs.some(pair=>key(...pair.sources)===key(...sources)))
      throw Error('This pair has already been saved. Check your latest reading position.');
    const id=book.pairSerial=(book.pairSerial||0)+1;
    pairs.push({id,sources,history:[first]});
    return id;
  }
  function revise(book,section,id,revision,input) {
    const active=comparisons(book,section).find(p=>p.id===id);
    const pair=book.comparisons?.find(p=>p.id===id);
    if (!active || active.revision!==revision || pair.history.length!==revision)
      throw Error('Return to your latest reading position before changing this comparison.');
    if (input.remove===true) {
      if(input.confirm!==true) throw Error('Confirm removal of the full comparison history.');
      book.comparisons.splice(book.comparisons.indexOf(pair),1);
      return;
    }
    const next=review(section,input);
    if (revision>=30) throw Error('This comparison has reached 30 revisions.');
    if (['title','note','judgment'].every(k=>next[k]===active[k])) throw Error('Change your title, judgment or note first.');
    pair.history.push(next);
  }
  function changes(book,section,since) {
    if (!Number.isInteger(since) || since<0 || since>=section) throw Error('Choose an earlier section.');
    return comparisons(book,section).filter(p=>p.section>since).map(p=>{
      const before=p.history.filter(r=>r.section<=since).at(-1);
      return {id:p.id,before,after:p.history.at(-1),updates:p.history.filter(r=>r.section>since).length};
    });
  }
  // A clue is one exact occurrence, irrespective of the number of labels.
  // Build from the currently visible records on every reading-point change.
  function trail(book,section) {
    const byKey=new Map();
    function include({page,start,quote}) {
      const id=position({page,start,quote});
      if(!byKey.has(id))byKey.set(id,{id,page,start,quote,labels:[],links:[],overlaps:[]});
      return byKey.get(id);
    }
    for(const entry of visible(book,section)){
      include(entry).labels.push({id:entry.id,label:entry.label,category:entry.category});
    }
    for(const pair of comparisons(book,section)){
      const nodes=pair.sources.map(include);
      nodes.forEach((node,i)=>node.links.push({
        other:nodes[1-i].id,side:i,id:pair.id,title:pair.title,section:pair.section,judgment:pair.judgment
      }));
    }
    const nodes=[...byKey.values()].sort((a,b)=>a.page-b.page||a.start-b.start||a.quote.length-b.quote.length);
    for(const [i,a] of nodes.entries()){
      for(let j=i+1;j<nodes.length;j++){
        const b=nodes[j];
        if(b.page!==a.page || b.start>=a.start+a.quote.length)break;
        a.overlaps.push(b.id);
        b.overlaps.push(a.id);
      }
    }
    return nodes;
  }
  function trailFilter(nodes,mode,query){
    const needle=String(query||'').trim().toLowerCase();
    return nodes.filter(a=>{
      if(mode==='shared'&&a.links.length<2)return false;
      if(mode==='overlap'&&!a.overlaps.length)return false;
      if(mode==='unused'&&a.links.length)return false;
      return !needle||[a.quote,...a.labels.flatMap(n=>[n.label,n.category]),...a.links.map(l=>l.title)]
        .some(v=>v.toLowerCase().includes(needle));
    });
  }
  root.BTL_STORY_ATLAS=Object.freeze({categories,trail,trailFilter,visible,add,remove,judgments,comparisons,save,revise,changes});
})(typeof window !== 'undefined' ? window : globalThis);
