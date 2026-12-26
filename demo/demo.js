'use strict';
(() => {
  const stories = [...window.BTL_DEMO_STORIES];
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const roman = ['I','II','III','IV','V','VI','VII'];
  const themes = new Set(['porcelain','graphite','warm-paper','pine','sage','night-sky','frost','deep-sea','sea-glass','amethyst']);
  const stopwords = new Set('the and from about does what where which after before this that with they them their have has had into than when what who why was were are for her his how did does can will would could should said tell there here its you our she him more one two any both does did who why where'.split(' '));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stored = (()=>{try { return JSON.parse(localStorage.getItem('btl.public.demo.v1') || '{}'); } catch {return {};}})();
  const state = {
    storyId: stories.some(s=>s.id===stored.storyId) ? stored.storyId : stories[0].id,
    progress: Object.fromEntries(stories.map(s=>[s.id, Math.max(1, Math.min(s.chapters.length, Number.isInteger(stored.progress?.[s.id]) ? stored.progress[s.id] : 1))])),
    view:'library', localExpanded:false, importing:false, importMessage:'', activePage:1, theme: themes.has(stored.theme) && stored.themeVersion===2 ? stored.theme : 'amethyst',
    person:null, query:'', answer:null, highlight:null
  };
  const themeNames=[['amethyst','Amethyst','Signature reading room','#29233a','#f0c994'],['graphite','Graphite','Calm dark neutrals','#20252a','#bad1e0'],['porcelain','Porcelain','Quiet and bright','#f7f9fb','#35546a'],['warm-paper','Warm Paper','Warm archival pages','#f2ebdd','#4b6172'],['pine','Pine','Deep forest','#222e27','#b9d2b2'],['sage','Sage','Light woodland','#e6f0e6','#365f48'],['night-sky','Night Sky','Ink blue','#1b2941','#b0c9f3'],['frost','Frost','Cool daylight','#e8f0fa','#315d93'],['deep-sea','Deep Sea','Dark ocean','#1b3339','#91e0d8'],['sea-glass','Sea Glass','Coastal quiet','#e0f1ef','#1b6972']];
  const viewTitles = {
    library:['BETWEEN THE LINES / YOUR LIBRARY','Your story, so far.','Import a real document. Read, search and track your place without uploading it to a server.'],
    story:['THE STORY, SO FAR','Turn the page, at your pace.','Read only through your selected stopping point. Future source passages stay hidden.'],
    people:['NAMES AND APPEARANCES','Know who you’ve met.','Character notes are limited to the chapters you have completed.'],
    relationships:['CHRONOLOGICAL EVIDENCE','Trace the connections.','Observed conversations are not automatically family ties or confirmed motives.'],
    evidence:['THE EVIDENCE DESK','Ask the source.','Explore prepared source-linked answers, or search the original sample passages.'],
    events:['THE STORY FILE','Events, with evidence.','See documented developments through your reading point.'],
    places:['THE STORY FILE','Places in context.','Find locations mentioned in passages you have reached.'],
    objects:['THE STORY FILE','Objects and clues.','Follow objects from the actual source without invented significance.'],
    trail:['STORY ATLAS','Follow a clue.','See which questions lead back to the same words.'],
    compare:['READER INVESTIGATIONS','Read the clues together.','Compare exact passages and track how your interpretation changes.'],
    recap:['YOUR READING CHECKPOINT','Your story so far.','A source-based reading checkpoint, not an AI-generated plot summary.']
  };
  function story(){return stories.find(s=>s.id===state.storyId);}
  function progress(){return state.progress[state.storyId];}
  function persist(){try{
    const publicStories=stories.filter(s=>!s.local);
    const safeProgress=Object.fromEntries(publicStories.map(s=>[s.id,state.progress[s.id]]));
    localStorage.setItem('btl.public.demo.v1', JSON.stringify({storyId:story().local?publicStories[0].id:state.storyId,progress:safeProgress,theme:state.theme,themeVersion:2}));}catch{}}
  function fmtChapter(n){return `CHAPTER ${roman[n-1] || n}`;}
  function sectionLabel(n){return story().local?`SECTION ${n}`:fmtChapter(n);}
  function setTheme(t){if(!themes.has(t)) return; state.theme=t;document.documentElement.dataset.theme=t; qs('#theme-select').value=t;persist();const options=qs('#theme-options');if(options)for(const b of qsa('[data-theme-choice]',options))b.setAttribute('aria-pressed',b.dataset.themeChoice===t?'true':'false');}
  function openStory(id){if(!stories.some(s=>s.id===id))return;state.storyId=id;state.query='';state.person=null;state.answer=null;state.highlight=null;state.activePage=1;persist();navigate('story');}
  function navigate(v,focusTitle=false){if(!viewTitles[v]||(['compare','trail'].includes(v)&&(!story().local||!atlas)))return;state.view=v;state.highlight=null;render();if(focusTitle){qs('#page-title').focus();}}
  function changeProgress(n){const s=story();if(!Number.isInteger(n)||n<1||n>s.chapters.length)return;state.progress[s.id]=n; state.query='';state.answer=null;state.localExpanded=false;if(s.local)state.activePage=s.chapters[n-1].fromPage;persist();render();}
  function goToPage(n){const s=story();if(!s.local||!Number.isInteger(n))return;const max=s.chapters[progress()-1].toPage;if(n<1||n>max){toast(`Only pages 1–${max} are available through your stopping point.`);return;}state.activePage=n;navigate('story');const page=qs('.source-reading-page');if(page){page.focus({preventScroll:true});page.scrollIntoView({block:'start',behavior:'auto'});}}
  function removeImported(id){const index=stories.findIndex(x=>x.id===id&&x.local);if(index===-1)return;const removed=stories.splice(index,1)[0];delete state.progress[id];if(state.storyId===id){state.storyId=stories[0].id;state.activePage=1;}state.person=null;state.answer=null;state.query='';state.importMessage=`${removed.title} removed from this tab. The file is not saved on a server.`;persist();navigate('library');toast('Imported document cleared from this tab');}
  const readingTabs=[['story','Overview'],['people','Characters'],['events','Events'],['places','Places'],['objects','Objects'],['relationships','Relationships'],['recap','Recap'],['evidence','Sources']];
  let readerSize=100;
  let importToken=0;
  const MAX_EXTRACTED_CHARACTERS=8*1024*1024;

  // Source-verified quotations with reader-supplied labels; not AI findings.
  function atlasCard(e) {
    const source={chapter:1,page:e.page,category:e.category,headline:e.label,
      note:'Labeled by the reader, not verified as a story fact or interpreted by AI.',
      quote:e.quote,status:'Reader note'};
    return '<div class="atlas-entry">'+sourceCard(source,true)+
      '<button type="button" class="clue-follow" data-follow-note="'+esc(e.id)+'">Follow this clue →</button> '+
      '<button type="button" class="atlas-remove" data-atlas-remove="'+esc(e.id)+
      '" aria-label="Remove '+esc(e.label)+' from Story Atlas">Remove reader note ×</button></div>';
  }
  function renderAtlasCapture(page) {
    return '<section class="atlas-capture" aria-labelledby="atlas-capture-heading">'+
      '<div class="atlas-capture-head"><p class="tiny-label">YOUR SOURCE-LINKED RESEARCH</p>'+
      '<h3 id="atlas-capture-heading">Save a passage to your Story Atlas</h3>'+
      '<p>Label exactly what you read. The browser checks the quotation against this source page, but cannot verify your interpretation. Notes disappear when this tab is refreshed or the document is removed.</p></div>'+
      '<form id="atlas-form" data-atlas-page="'+page+'">'+
      '<div class="atlas-fields"><label for="atlas-category">File under</label>'+
      '<select id="atlas-category" required><option value="Event">Event</option><option value="Place">Place</option><option value="Object">Object</option><option value="Relationship">Relationship</option></select>'+
      '<label for="atlas-label">Your short label</label>'+
      '<input id="atlas-label" type="text" maxlength="90" required placeholder="Example: Key found near the archive"></div>'+
      '<label for="atlas-quote">Exact quotation from '+sourceType()+' page '+page+'</label>'+
      '<textarea id="atlas-quote" rows="3" minlength="12" maxlength="420" required placeholder="Highlight text above and choose Use selection, or copy and paste an exact 12–420 character passage."></textarea>'+
      '<div class="atlas-actions"><button type="button" class="button-outline" data-atlas-selection>Use highlighted passage</button>'+
      '<button type="submit" class="button-primary">Save source-linked note →</button></div>'+
      '<p id="atlas-status" class="atlas-status" role="status" aria-live="polite"></p></form></section>';
  }

  function renderSidebar(){
    const s=story(), p=progress(), el=qs('#sidebar-book-panel'); if(!el)return;
    el.innerHTML=`<label for="sidebar-story">Selected title</label><select id="sidebar-story">${stories.map(b=>`<option value="${esc(b.id)}" ${b.id===s.id?'selected':''}>${esc(b.title)}</option>`).join('')}</select><div class="sidebar-selected"><span>${s.caseStudy?'SAMPLE MYSTERY':s.local?'YOUR PRIVATE DOCUMENT':'CURATED DEMO GUIDE'}</span><strong>${esc(s.title)}</strong><small>${s.local?`${s.pages.length} ${sourceType()} pages`:`${s.chapters.length} sample chapters`}</small></div><label for="sidebar-position">Last ${s.local?'section':'chapter'} completed</label><select id="sidebar-position">${s.chapters.map((c,i)=>`<option value="${i+1}" ${i+1===p?'selected':''}>${s.local?'Section':'Chapter'} ${i+1}</option>`).join('')}</select><p class="sidebar-hint">Only source material through your selected reading point is available.</p><button type="button" class="sidebar-open" data-sidebar-read>Open my compendium →</button><button type="button" class="sidebar-secondary" data-sidebar-import>Upload a book (PDF or TXT) ↑</button>${s.local?`<button type="button" class="sidebar-secondary" data-remove-story="${esc(s.id)}">${s.caseStudy?'Close sample':'Remove this imported book'} ×</button>`:''}`;
  }
  const atlas=window.BTL_STORY_ATLAS;
  const notes=(book,p)=>atlas?.visible(book,p)||[];
  const sourceType=()=>story().format||'PDF';
  const sectionName=n=>n?'Section '+n:'Before reading';
  function openCase(){
    let book=stories.find(s=>s.caseStudy);
    if(!book){
      const pages=[
        'From the harbor log, signed by Nell at dawn. “I watched the last boat leave at midnight. The lamp on the north pier was dark.”',
        'A postcard from the ferryman, found behind the ticket desk. “At midnight the north lamp was burning. I steered straight for it.”',
        'Inside the clock, a brass tag read, “Advance the ferry clock by ten minutes.” Nell turned the page. The lamp had gone out at eleven fifty-five by the harbor clock.'
      ];
      book=window.BTL_LOCAL_ENGINE.build('The Last Crossing',pages);
      book.caseStudy=true;book.format='Story';book.id='case-crossing';
      const a=atlas.add(book,1,{page:1,category:'Event',label:'Harbor log',quote:pages[0].split('“')[1].slice(0,-1)});
      const b=atlas.add(book,2,{page:2,category:'Event',label:'Postcard',quote:pages[1].split('“')[1].slice(0,-1)});
      atlas.save(book,2,{first:a.id,second:b.id,title:'Was the lamp lit at midnight?',judgment:'conflict',note:'The log and the postcard put the same lamp in two different states.'});
      const c=atlas.add(book,3,{page:3,category:'Object',label:'Brass clock tag',quote:pages[2].split('“')[1].split('”')[0]});
      atlas.save(book,3,{first:b.id,second:c.id,title:'Which clock did the ferryman use?',judgment:'unclear',note:'The postcard gives a time without naming a clock.'});
      stories.unshift(book);state.progress[book.id]=2;
    }
    openStory(book.id);navigate('compare',true);
  }
  function quotePreview(s,a,i,link=true){
    const text=s.pages[a.page-1].text,end=a.start+a.quote.length;
    return `<article class="pair-source"><span class="tiny-label">SOURCE ${i?'B':'A'} · PAGE ${a.page}</span>
      <blockquote>${a.start>74?'…':''}${esc(text.slice(Math.max(0,a.start-74),a.start))}<mark>${esc(a.quote)}</mark>${esc(text.slice(end,end+74))}${end+74<text.length?'…':''}</blockquote>
      ${link?`<button type="button" class="button-outline" data-exact-source="${i}" aria-label="Read source ${i?'B':'A'} on page ${a.page}">Read page ${a.page} ↗</button><button type="button" class="clue-follow" data-follow-source="${i}">Follow source ${i?'B':'A'} →</button>`:''}</article>`;
  }
  function comparisonForm(pair,available){
    const current=pair?.judgment||'unclear';
    return `<form class="pair-form" data-comparison-form="${pair?.id||0}" data-revision="${pair?.revision||0}">
      ${pair?'':`<div class="pair-grid">${['A','B'].map((letter,i)=>`<label>Source ${letter}<select name="${i?'second':'first'}">${available.map((entry,j)=>`<option value="${esc(entry.id)}" ${i===j?'selected':''}>p. ${entry.page} · ${esc(entry.label)}</option>`).join('')}</select></label>`).join('')}</div>
        <div class="pair-grid" data-preview>${available.slice(0,2).map((a,i)=>quotePreview(story(),a,i,false)).join('')}</div>`}
      <label>Question or title<input name="title" maxlength="90" required placeholder="What are you trying to find out?" value="${esc(pair?.title||'')}"></label>
      <label>Your interpretation<select name="judgment">${Object.entries(atlas.judgments).map(([value,label])=>`<option value="${value}" ${current===value?'selected':''}>${label}</option>`).join('')}</select></label>
      <label>Reasoning (optional)<textarea rows="3" name="note" maxlength="800">${esc(pair?.note||'')}</textarea></label>
      <div><button class="button-primary" type="submit">${pair?'Save revision':'Save comparison'}</button></div>
      <span class="pair-message" role="status"></span></form>`;
  }
  function pairCard(s,pair){
    const revisions=pair.history.map((r,i)=>`<li><small>Section ${r.section} · Revision ${i+1}</small><strong>${esc(r.title)} · ${atlas.judgments[r.judgment]}</strong>${esc(r.note)}</li>`).join('');
    return `<article class="pair-card" tabindex="-1" data-pair="${pair.id}" data-revision="${pair.revision}">
      <div class="pair-kicker"><span class="tiny-label">SECTION ${pair.section} · REVISION ${pair.revision}</span><strong>${atlas.judgments[pair.judgment]}</strong></div>
      <h3>${esc(pair.title)}</h3><p>${esc(pair.note)}</p>
      <div class="pair-grid">${pair.sources.map((a,i)=>quotePreview(s,a,i)).join('')}</div>
      <details class="pair-edit"><summary>Revise interpretation</summary>${comparisonForm(pair)}</details>
      <details><summary>Revision history (${pair.revision})</summary><ol>${revisions}</ol></details>
      <button type="button" class="atlas-remove" data-delete-pair="${pair.id}">Delete comparison</button><span class="pair-message" role="status"></span>
    </article>`;
  }
  function recapChanges(s,p,since=p-1){
    const rows=atlas.changes(s,p,since);
    return `<section class="pair-card changes"><span class="tiny-label">YOUR READING JOURNAL</span><h3>What changed?</h3>
      <label>Compare section ${p} with <select id="compare-since">${Array.from({length:p},(_,i)=>`<option value="${i}" ${i===since?'selected':''}>${sectionName(i)}</option>`).join('')}</select></label>
      ${rows.length?rows.map(({id,before,after,updates})=>`<div class="change-row"><button class="button-outline" data-review-pair="${id}">${esc(after.title)} ↗</button>
        <div class="pair-grid">${[before,after].map((r,i)=>`<div><small>${i?'Now':'Before'}</small><strong>${r?atlas.judgments[r.judgment]:'New comparison'}</strong>${r?esc(r.note):''}</div>`).join('')}</div>
        <small>${updates} saved ${updates===1?'entry':'entries'} in this interval</small></div>`).join(''):'<p>No comparisons changed during this interval.</p>'}
      <button class="button-outline" data-view-inline="compare">All comparisons →</button></section>`;
  }
  function renderComparisons(s,p){
    const available=notes(s,p),pairs=atlas.comparisons(s,p);
    const shared=s.caseStudy&&p===3&&atlas.trail(s,p).find(n=>n.page===2&&n.links.length>1);
    return `<section class="pair-desk">
      <div class="workspace-header"><div><p class="tiny-label">${esc(s.title)} · THROUGH SECTION ${p}</p><h2>Compare passages</h2>
      <p>Save two passages in Story Atlas to read them together. Interpretations stay in this tab until you refresh or remove the book.</p></div>${storyPicker()}</div>
      ${s.caseStudy?`<aside class="case-lead"><div><span class="tiny-label">ORIGINAL MYSTERY · FICTIONAL READER NOTES</span>
        <h3>The Last Crossing</h3><p>${p===1?'The log is your first clue. Unlock the postcard for a second account.':p===2?'Two witnesses disagree. Read both accounts below, then open the last clue.':shared?'The postcard now connects two questions. Follow it, then revise your interpretation.':'Read the last clue and revisit your interpretation.'}</p>
        ${p===3?`<blockquote>${esc(s.pages[2].text)}</blockquote>`:''}</div>
        ${p<3?`<button class="button-primary" data-set-progress="${p+1}">${p===1?'Read both accounts':'Reveal final clue'} →</button>`:shared?`<button class="button-primary" data-open-trace="${shared.id}">Follow the postcard →</button>`:'<button class="button-outline" data-view-inline="recap">View recap →</button>'}</aside>`:''}
      <div class="pair-actions"><button class="button-outline" data-view-inline="trail">Clue trail →</button><button class="button-outline" data-view-inline="story">Read &amp; collect passages</button>
        ${p>1?`<button class="button-outline" data-set-progress="${p-1}">← Rewind one section</button>`:''}
        ${p<s.chapters.length&&!s.caseStudy?`<button class="button-outline" data-set-progress="${p+1}">Next section →</button>`:''}</div>
      ${available.length>=2?`<details class="pair-card" ${pairs.length?'':'open'}><summary>New comparison · ${available.length} available passages</summary>${comparisonForm(null,available)}</details>`:
        '<p>In Overview, highlight text and choose “Use highlighted passage”. Give it a label and save. Repeat for another passage.</p>'}
      ${pairs.length?`<label class="pair-filter">Find a comparison<input type="search" id="pair-filter" placeholder="Title, note, quote or interpretation"></label>
      <p role="status" id="pair-count">${pairs.length} saved</p>`:''}
      ${pairs.sort((a,b)=>a.id-b.id).map(pair=>pairCard(s,pair)).join('')}</section>`;
  }
  // No saved state for the trail. IDs are offsets within this document only.
  const clueName=node=>node.labels[0]?.label||'Passage on page '+node.page;
  function trailRows(filtered,selected){
    if(!filtered.length)return '<p>No passages match. Try another filter or search term.</p>';
    return filtered.map(a=>`<button type="button" class="clue-row" data-trace="${a.id}" aria-current="${a===selected}">
        <small>p. ${a.page} · ${a.links.length===1?'1 comparison':a.links.length+' comparisons'}${a.overlaps.length?' · Overlap':''}</small>
        <strong>${esc(clueName(a))}</strong><span>${esc(a.quote)}</span></button>`).join('');
  }
  function trailDetail(nodes,selected){
    if(!selected)return '';
    const a=selected,where=nodes.indexOf(a),byId=new Map(nodes.map(n=>[n.id,n]));
    
    const canPair=a.labels.length&&nodes.some(other=>other!==a&&other.labels.length);
    const related=a.links.map(link=>{
      const b=byId.get(link.other);
      return `<li><small>Section ${link.section} · ${atlas.judgments[link.judgment]}</small>
      <button type="button" class="clue-relation" data-review-pair="${link.id}">${esc(link.title)} ↗</button>
      <button type="button" class="clue-follow" data-trace="${b.id}">Follow to p. ${b.page} · ${esc(clueName(b))} →</button></li>`;
    }).join('');
    return `<div class="pair-kicker"><span class="tiny-label">PAGE ${a.page} · PASSAGE ${where+1} OF ${nodes.length}</span></div>
      <h3>${esc(clueName(a))}</h3>
      <div class="clue-tags">${a.labels.map(label=>`<span>${esc(label.category)} · ${esc(label.label)}</span>`).join('')||'<span>Kept by a comparison</span>'}</div>
      <blockquote>${esc(a.quote)}</blockquote>
      <div class="pair-actions"><button class="button-primary" data-read-clue="${a.id}">Read in context ↗</button>
        ${canPair?`<button class="button-outline" data-use-clue="${a.id}">Compare from here</button>`:''}</div>
      ${a.overlaps.length?`<aside class="clue-overlap"><strong>Shared wording on this page</strong><p>These selections cover some of the same text. Count that wording only once.</p>
        ${a.overlaps.map(id=>`<button class="clue-follow" data-trace="${id}">${esc(clueName(byId.get(id)))} →</button>`).join('')}</aside>`:''}
      <h4>Comparisons using this passage</h4>
      ${a.links.length>1?'<p>Each comparison below uses this same passage. Reusing a quote adds no new witness.</p>':''}
      ${related?'<ul>'+related+'</ul>':'<p>No saved comparisons use this passage yet.</p>'}
      <div class="pair-actions"><button type="button" class="button-outline" data-trail-index="1">Back to list ↑</button></div>`;
  }
  function renderTrail(book,p){
    const nodes=atlas.trail(book,p);
    const count=nodes.filter(n=>n.links.length>1).length;
    const overlaps=nodes.filter(n=>n.overlaps.length).length;
    return `<section class="clue-desk">
      <div class="workspace-header"><div><p class="tiny-label">${esc(book.title)} · THROUGH SECTION ${p}</p>
      <h2>Clue trail</h2><p>Follow the same passage through different interpretations. Quotes appear in reading order.</p></div>${storyPicker()}</div>
      <div class="pair-actions">
       ${p>1?`<button class="button-outline" data-set-progress="${p-1}">← Rewind one section</button>`:''}
       ${p<book.chapters.length?`<button class="button-outline" data-set-progress="${p+1}">${book.caseStudy&&p===2?'Reveal final clue':'Next section'} →</button>`:''}
       <button class="button-outline" data-view-inline="story">Collect passages</button></div>
      ${nodes.length?`<div class="clue-tools">
       <label class="pair-filter">Search clues<input id="clue-search" type="search" placeholder="Quote, label or question" autocomplete="off"></label>
       <label class="pair-filter">Show<select id="clue-mode"><option value="all">All passages (${nodes.length})</option>
       <option value="shared">Used more than once (${count})</option><option value="overlap">Overlapping passages (${overlaps})</option>
       <option value="unused">No comparisons yet</option></select></label></div>
       <div class="clue-columns"><div class="clue-index"><p role="status" id="clue-count">${nodes.length} of ${nodes.length} passages</p>
       <div id="clue-rows">${trailRows(nodes,nodes[0])}</div></div>
       <article tabindex="-1" id="clue-detail" class="pair-card">${trailDetail(nodes,nodes[0])}</article></div>`:
       '<div class="case-lead"><p>Save a quotation in Story Atlas from Overview. Its exact position and all your connections will appear here.</p></div>'}</section>`;
  }
  function selectClue(id){
    const nodes=atlas.trail(story(),progress());
    const mode=qs('#clue-mode'),search=qs('#clue-search');
    if(!mode||!search)return;
    let rows=atlas.trailFilter(nodes,mode.value,search.value);
    const selected=id?nodes.find(n=>n.id===id):rows[0];
    if(id&&!selected)return;
    if(id&&!rows.includes(selected)){
      rows=nodes;mode.value='all';search.value='';
    }
    qs('#clue-count').textContent=rows.length+' of '+nodes.length+' passages';
    const detail=qs('#clue-detail');
    detail.hidden=!selected;
    detail.innerHTML=trailDetail(nodes,selected);
    qs('#clue-rows').innerHTML=trailRows(rows,selected);
    if(id){detail.focus({preventScroll:true});detail.scrollIntoView({block:'start'});}
  }
  function useClue(node){
    const other=atlas.trail(story(),progress()).filter(b=>b.id!==node.id&&b.labels.length);
    const partner=other.find(b=>!node.links.some(link=>link.other===b.id))||other[0];
    if(!node.labels.length||!partner)return;
    navigate('compare');
    const form=qs('[data-comparison-form="0"]');
    form.closest('details').open=true;
    form.elements.first.value=node.labels[0].id;
    form.elements.second.value=partner.labels[0].id;
    refreshPreview(form);
    form.elements.first.focus({preventScroll:true});form.scrollIntoView({block:'start'});
  }
  function refreshPreview(form){
    qs('[data-preview]',form).innerHTML=pickedSources(form).map((a,i)=>quotePreview(story(),a,i,false)).join('');
  }
  function focusPair(id){
    const card=qs('[data-pair="'+id+'"]');
    card?.focus?.({preventScroll:true});card?.scrollIntoView?.({block:'start'});
  }
  function pickedSources(form){
    const available=notes(story(),progress());
    return ['first','second'].map(k=>available.find(a=>a.id===form.elements[k].value));
  }
  qs('#view-content').addEventListener('input',ev=>{
    if(ev.target.id==='clue-search'){selectClue();return;}
    if(ev.target.id==='atlas-quote'){delete ev.target.dataset.selected;delete ev.target.dataset.start;}
    if(ev.target.id!=='pair-filter')return;
    const q=ev.target.value.toLowerCase().trim();
    const matches=atlas.comparisons(story(),progress()).filter(pair=>
      [pair.title,pair.note,atlas.judgments[pair.judgment],...pair.sources.map(a=>a.quote)].some(v=>v.toLowerCase().includes(q)));
    for(const el of qsa('[data-pair]'))el.hidden=!matches.some(row=>row.id===Number(el.dataset.pair));
    qs('#pair-count').textContent=matches.length?matches.length+' matching':'No matching comparisons';
  });
  function saveComparison(form){
    const fields=form.elements, id=Number(form.dataset.comparisonForm);
    const input={title:fields.title.value,judgment:fields.judgment.value,note:fields.note.value};
    try{
      let target=id;
      if(id)atlas.revise(story(),progress(),id,Number(form.dataset.revision),input);
      else target=atlas.save(story(),progress(),{...input,first:fields.first.value,second:fields.second.value});
      render();focusPair(target);toast(id?'Revision saved in this tab':'Comparison saved in this tab');
    }catch(err){qs('.pair-message',form).textContent=err.message;}
  }
  function openExact(btn){
    const s=story(),card=btn.closest('[data-pair]');
    const sources=atlas.comparisons(s,progress()).find(r=>r.id===Number(card.dataset.pair))?.sources;
    const a=sources?.[Number(btn.dataset.exactSource)];
    if(!a)return;
    readOccurrence(s,a);
  }
  function readOccurrence(s,a){
    goToPage(a.page);
    const text=s.pages[a.page-1].text;
    const region=qs('.source-reading-text');
    region.innerHTML=esc(text.slice(0,a.start))+'<mark tabindex="-1">'+esc(a.quote)+'</mark>'+esc(text.slice(a.start+a.quote.length));
    const mark=qs('mark',region);mark.focus();mark.scrollIntoView({block:'center'});
  }
  function renderGuideTabs(){
    const el=qs('#workspace-tabs');if(!el)return;
    el.hidden=state.view==='library';
    if(el.hidden){el.innerHTML='';return;}
    const s=story(),p=progress();
    const tabs=readingTabs.slice();if(s.local&&atlas)tabs.splice(1,0,['compare','Compare'],['trail','Clue trail']);
    el.innerHTML=tabs.map(([view,label])=>{const count=s.local&&['events','places','objects','relationships'].includes(view)?notes(s,p).filter(e=>e.category===({events:'Event',places:'Place',objects:'Object',relationships:'Relationship'}[view])).length:view==='people'?s.people.filter(x=>x.first<=p).length:
      view==='events'?s.evidence.filter(x=>x.category==='Event'&&x.chapter<=p).length:
      view==='objects'?s.evidence.filter(x=>x.category==='Object'&&x.chapter<=p).length:
      view==='places'?s.evidence.filter(x=>x.category==='Place'&&x.chapter<=p).length:
      view==='relationships'?s.evidence.filter(x=>(x.category==='Relationship'||x.category==='Interaction')&&x.chapter<=p).length:null;
      return `<button type="button" data-guide-view="${view}" class="guide-tab ${state.view===view?'current':''}" ${state.view===view?'aria-current="page"':''}>${label}${count!==null?` <span>${count}</span>`:''}</button>`}).join('');
  }
  function render(){
    const s=story(),p=progress();const [eyebrow,title,sub]=viewTitles[state.view];
    qs('#page-eyebrow').textContent=eyebrow;
    qs('#page-title').textContent=title;
    qs('#page-description').textContent=sub;
    qs('#progress-summary').innerHTML=`<span class="summary-icon" aria-hidden="true">${p}/${s.chapters.length}</span><span><strong>${esc(s.title)}</strong><small>${s.local?'Pages available through section':'Completed chapters:'} ${p} of ${s.chapters.length}</small></span>`;
    for(const btn of qsa('[data-top-view]')){const active=btn.dataset.topView===state.view;btn.classList.toggle('active',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');}
    for(const btn of qsa('[data-view].nav-item')){
      const selected=btn.dataset.view===state.view;
      btn.classList.toggle('active',selected);
      if(selected)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
    }
    const upgrade=qs('.demo-upgrade');if(upgrade)upgrade.hidden=state.view!=='library';
    renderSidebar();renderGuideTabs();
    qs('#view-content').innerHTML=(
      state.view==='library' ? renderLibrary() : state.view==='story' ? renderStory() :
      state.view==='people' ? renderPeople() : state.view==='relationships' ? renderRelationships() :
      state.view==='events'||state.view==='places'||state.view==='objects' ? renderStoryCategory(state.view) :
      state.view==='trail' ? renderTrail(s,p) : state.view==='compare' ? renderComparisons(s,p) : state.view==='recap' ? renderRecap() : renderEvidence()
    );
    if(state.view==='story'&&state.highlight){const node=qs(`#chapter-${state.highlight}`);if(node){node.classList.add('focused-source');node.scrollIntoView({block:'nearest',behavior:'auto'});}}
  }
  function renderLibrary() {
    const local=stories.filter(s=>s.local);
    const sample=stories.filter(s=>!s.local);
    const cards=sample.map(s=>`<button type="button" class="sample-tile" data-open-story="${s.id}"><span class="sample-book-glyph" aria-hidden="true">${s.id==='archive'?'A':'O'}</span><span><small>${esc(s.genre)}</small><strong>${esc(s.title)}</strong><em>${esc(s.subtitle)}</em></span><span aria-hidden="true">↗</span></button>`).join('');
    return `<section aria-label="Your reading library" class="library-scene">
      <div class="import-hero"><div class="import-hero-copy"><p class="tiny-label">THE REAL WORKSPACE · PRIVATE BROWSER EDITION</p><h2>Bring your own <em>story.</em></h2><p class="import-lead">Choose a PDF or text file from your device. Read it, find passages, follow your place, and review evidence inside a proper library. No demo account and no connection to anyone's home server.</p>
      <div class="import-actions"><input id="book-upload" type="file" accept=".pdf,.txt,application/pdf,text/plain" aria-label="Import a PDF or text document" hidden><button type="button" class="button-primary import-button" data-import-trigger ${state.importing?'disabled':''}>Import PDF or text <span aria-hidden="true">↗</span></button>${state.importing?'<button type="button" class="button-outline" data-cancel-import>Cancel import</button>':''}<span class="file-limit">Up to 40 MB · 800 PDF pages · Selectable text only</span></div>
      <p class="import-privacy">Your document and notes stay in this browser tab. Closing or refreshing clears them. No uploads or AI service.</p><div id="import-status" class="import-status" role="status" aria-live="polite">${esc(state.importMessage)}</div></div>
      <div class="import-preview" aria-label="Screenshot of the private Between the Lines reader"><div class="real-product-shot"><div class="shot-bar"><span class="shot-indicator"></span> INSIDE THE PRIVATE APPLICATION</div><img src="../assets/app-reader.webp" alt="Actual private Between the Lines reading room with chapter controls and source reference tabs" loading="lazy"><div class="shot-caption">The real reader, reimagined for the browser with local files</div></div></div></div>
      <aside class="case-lead"><div><p class="tiny-label">TRY A THREE-PAGE MYSTERY</p><h3>The Last Crossing</h3><p>Two witnesses. One harbor lamp. Compare their accounts and decide what happened at midnight.</p></div><button type="button" class="button-primary" data-case="crossing" ${state.importing?'disabled':''}>${local.some(b=>b.caseStudy)?'Resume':'Open'} the case →</button></aside>
      ${local.length?`<div class="section-label"><span>YOUR PRIVATE DOCUMENTS</span><span>${local.length} OPEN IN THIS TAB</span></div><div class="imported-shelf">${local.map(b=>`<article class="imported-card"><div class="imported-cover" aria-hidden="true"><span>BTL</span><strong>${esc(b.title.slice(0,36))}</strong><small>${b.caseStudy?'SAMPLE':esc(b.format)}</small></div><div><p class="tiny-label">${b.caseStudy?'ORIGINAL FICTION':'LOCAL DOCUMENT'} · ${b.pages.length} PAGES</p><h3>${esc(b.title)}</h3><p>Search passages, compare evidence and revisit your Story Atlas notes.</p><div class="imported-card-actions"><button type="button" class="button-primary" data-open-story="${esc(b.id)}">Continue reading <span aria-hidden="true">→</span></button><button type="button" class="button-outline" data-remove-story="${esc(b.id)}">Remove book ×</button></div></div></article>`).join('')}</div>`:''}
      <div class="feature-pulse"><div><span class="feature-symbol">01</span><h3>A real document</h3><p>Search your own PDF or text file and open the matching pages.</p></div><div><span class="feature-symbol">02</span><h3>Your place, protected</h3><p>Keep later sections behind your chosen reading progress.</p></div><div><span class="feature-symbol">03</span><h3>Verify every claim</h3><p>Search exact passages and review suggestions instead of trusting invented facts.</p></div></div>
      <details class="sample-drawer"><summary>Prefer to explore without a PDF? <strong>Open sample stories</strong><span aria-hidden="true">＋</span></summary><div class="sample-list">${cards}</div><p class="sample-hint">The short original stories are optional. They demonstrate curated character and relationship examples; imported PDFs offer real-text reading and search without cloud AI.</p></details>
    </section>`;
  }
  function storyPicker(){return `<div class="story-selector"><label for="story-pick">Reading</label><select id="story-pick">${stories.map(s=>`<option value="${s.id}" ${s.id===state.storyId?'selected':''}>${esc(s.title)}</option>`).join('')}</select></div>`;}
  function progressControls(){const s=story(),p=progress();return `<div class="chapter-progress-widget"><div class="chapter-progress-title"><span>LAST COMPLETED CHAPTER</span><strong>${fmtChapter(p)} <span>/ ${s.chapters.length}</span></strong></div><div class="chapter-buttons" role="group" aria-label="Set reading progress">${s.chapters.map((c,i)=>`<button type="button" class="chapter-button ${i+1===p?'current':''} ${i+1<p?'finished':''}" aria-label="Mark through chapter ${i+1}" aria-pressed="${p===i+1}" data-set-progress="${i+1}">${roman[i]}</button>`).join('')}</div><div class="progress-arrows"><button class="button-outline" data-set-progress="${p-1}" ${p===1?'disabled':''}>← Earlier point</button><button class="button-primary" data-set-progress="${p+1}" ${p===s.chapters.length?'disabled':''}>Finish next chapter →</button></div></div>`;}
  function renderStory(){const s=story(),p=progress();if(s.local)return renderImportedStory(s,p);return `<section aria-label="Story guide"><div class="reading-header"><div><p class="tiny-label">READING NOW / ${esc(s.genre)}</p><h2>${esc(s.title)}</h2><p>${esc(s.subtitle)}</p></div>${storyPicker()}</div>${progressControls()}<div class="section-label"><span>VERIFIED FROM THE SOURCE</span><span>CHAPTERS THROUGH ${roman[p-1]}</span></div><div class="chapter-feed">${s.chapters.map((c,i)=>i<p?`<article id="chapter-${i+1}" class="chapter-open"><div class="chapter-stamp"><span>${roman[i]}</span><small>READ</small></div><div class="chapter-copy"><p class="tiny-label">${fmtChapter(i+1)}</p><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><div class="chapter-bottom">${s.evidence.filter(e=>e.chapter===i+1).length} source-linked observations · <button class="text-button" data-view-inline="evidence">See evidence →</button></div></div></article>`:`<article class="chapter-locked" aria-label="Chapter ${i+1} is unavailable"><div class="chapter-stamp"><span>${roman[i]}</span><small>LOCKED</small></div><div><span class="locked-heading">Chapter ${roman[i]}</span><p>This chapter’s title, text, characters and clues stay hidden.</p></div><span class="lock-badge" aria-hidden="true">✳</span></article>`).join('')}</div><div class="bottom-note">Only the chapters you choose to finish are used by the Characters, Relationships and Ask the source sections.</div></section>`;}
  function sourceCard(e,mini=false){return `<article class="source-card ${mini?'source-mini':''}"><div class="source-card-top"><span class="tiny-label">${e.page?`SOURCE PAGE ${e.page}`:fmtChapter(e.chapter)} · ${esc(e.category)}</span><span class="status-chip ${e.status==='Reported by a character'?'reported':''}">${esc(e.status)}</span></div><h3>${esc(e.headline)}</h3><p>${esc(e.note)}</p><blockquote>${esc(e.quote)}</blockquote><button class="button-outline source-jump" ${e.page?`data-source-page="${e.page}"`:`data-source-chapter="${e.chapter}"`}>${e.page?`Open ${sourceType()} page ${e.page} ↗`:'Read the original chapter ↗'}</button></article>`;}
  function renderPeople(){const s=story(),p=progress();if(s.local)return renderImportedPeople(s,p);const visible=s.people.filter(c=>c.first<=p);const sel=visible.find(c=>c.id===state.person)||visible[0];state.person=sel?.id;
    return `<section aria-label="Characters"><div class="workspace-header"><div><p class="tiny-label">SOURCE FIRST / ${esc(s.title)}</p><h2>${visible.length} people in your completed chapters</h2><p>Descriptions never claim details from unopened chapters.</p></div>${storyPicker()}</div><div class="people-layout"><div class="people-list"><div class="section-label"><span>CHARACTER INDEX</span><span>${visible.length} RECORDS</span></div>${visible.map(c=>`<button type="button" class="person-row ${sel.id===c.id?'selected':''}" aria-pressed="${sel.id===c.id}" data-person="${c.id}"><span class="person-monogram">${esc(c.name.split(' ').map(x=>x[0]).join(''))}</span><span><strong>${esc(c.name)}</strong><small>First noted: ${fmtChapter(c.first)}</small></span><span aria-hidden="true">→</span></button>`).join('')}</div>
    <div class="person-detail"><p class="tiny-label">CHARACTER DOSSIER / EVIDENCE VISIBLE</p><h2>${esc(sel.name)}</h2><span class="character-role">${esc(sel.role)}</span><p class="character-description">${esc(sel.description)}</p><div class="section-label"><span>SOURCE-LINKED APPEARANCES</span><span>${s.evidence.filter(e=>e.chapter<=p&&e.people.includes(sel.id)).length} ENTRIES</span></div><div class="sources-stack">${s.evidence.filter(e=>e.chapter<=p&&e.people.includes(sel.id)).map(e=>sourceCard(e,true)).join('')||'<p class="empty-note">No source observations yet.</p>'}</div></div></div></section>`;}
  function renderRelationships(){const s=story(),p=progress();if(s.local)return renderImportedRelationships(s,p);const rel=s.evidence.filter(e=>e.chapter<=p&&(e.category==='Relationship'||e.category==='Interaction'));
    const pairs=new Map();for(const e of rel){let key=[...e.people].sort().join('~');let item=pairs.get(key)||[];item.push(e);pairs.set(key,item);}
    return `<section aria-label="Relationship evidence"><div class="workspace-header"><div><p class="tiny-label">FROM NARRATED TEXT, NOT ASSUMPTION</p><h2>People in context.</h2><p>Chronological notes distinguish directly stated family ties from interactions and reported claims.</p></div>${storyPicker()}</div><div class="relationship-explainer"><span aria-hidden="true">◇</span><p><strong>Not every conversation is a relationship.</strong> The app records who interacted and where the evidence appears. It doesn't infer friendship, love, or motivation just because people share a scene.</p></div>${pairs.size?Array.from(pairs.entries()).map(([k,entries])=>{
      const names=k.split('~').map(id=>s.people.find(c=>c.id===id)?.name||id);
      return `<article class="relationship-group"><div class="relationship-heading"><p class="tiny-label">A SOURCE-LINKED CONNECTION</p><h3>${names.map(esc).join('<span class="pair-symbol"> ↔ </span>')}</h3><span>${entries.length} evidence ${entries.length===1?'entry':'entries'}</span></div><div class="relationship-timeline">${entries.map(e=>sourceCard(e,true)).join('')}</div></article>`;
    }).join(''):`<div class="empty-state"><div aria-hidden="true">◇</div><h3>No observed relationships yet.</h3><p>Only completed chapters count. The source may not have introduced a direct connection yet.</p></div>`}<div class="bottom-note">Nothing here is generated by a live AI model. The status labels preserve the distinction between an action, a report, and a verified relationship.</div></section>`;}
  function renderEvidence(){const s=story(),p=progress();if(s.local)return renderImportedEvidence(s,p);const qsample=s.qa.slice(0,4);
    const previous=state.answer;
    let answerHtml='<div class="answer-idle"><div class="answer-glyph" aria-hidden="true">✳</div><h3>An answer begins with a passage.</h3><p>Ask about a character, object or event in the sample. We’ll show source evidence where the completed chapters support it, and say when they don’t.</p></div>';
    if(previous){answerHtml=previous.mode==='hidden'?`<div class="answer-content"><span class="answer-status unknown-status">NOT ESTABLISHED YET</span><h3>Beyond your current stopping point</h3><p>${esc(previous.text)}</p><div class="bottom-note">Nothing from unopened chapters is revealed.</div></div>`: previous.mode==='none'?`<div class="answer-content"><span class="answer-status unknown-status">NO VERIFIED ANSWER</span><h3>Not established by the available passages</h3><p>${esc(previous.text)}</p></div>`:`<div class="answer-content"><span class="answer-status">${previous.mode==='match'?'PASSAGE MATCH · NOT A VERIFIED ANSWER':'SUPPORTED BY THE SOURCE'}</span><h3>${esc(previous.heading)}</h3><p>${esc(previous.text)}</p><div class="quote-evidence"><span>${fmtChapter(previous.e.chapter)} · ORIGINAL EXCERPT</span><blockquote>${esc(previous.e.quote)}</blockquote><button class="button-outline" data-source-chapter="${previous.e.chapter}">Open source passage ↗</button></div></div>`;}
    return `<section aria-label="Ask the source"><div class="workspace-header"><div><p class="tiny-label">NO BLACK-BOX ASSERTIONS</p><h2>The evidence desk.</h2><p>Try a question below. The sample uses authored answers and a literal passage search, not an AI service.</p></div>${storyPicker()}</div>
    <div class="ask-layout"><div class="ask-left"><div class="ask-card"><div class="section-label"><span>ASK A QUESTION</span><span>THROUGH ${fmtChapter(p)}</span></div><form id="ask-form"><label for="question-input">What would you like to know?</label><textarea id="question-input" maxlength="350" rows="3" placeholder="For example: Who found the key?" required>${esc(state.query)}</textarea><button type="submit" class="button-primary">Find source evidence <span aria-hidden="true">→</span></button></form></div><div class="prompt-card"><p class="tiny-label">TRY THESE QUESTIONS</p>${qsample.map(q=>`<button data-question="${q.id}" class="prompt-button">${esc(q.prompt)}<span aria-hidden="true">↗</span></button>`).join('')}</div></div><div class="answer-pane" role="status" aria-live="polite" tabindex="-1">${answerHtml}</div></div><div class="section-label source-list-label"><span>ALL UNLOCKED SOURCE OBSERVATIONS</span><span>${s.evidence.filter(e=>e.chapter<=p).length} RECORDS</span></div><div class="evidence-list">${s.evidence.filter(e=>e.chapter<=p).map(e=>sourceCard(e,true)).join('')}</div></section>`;}
  function renderStoryCategory(view){
    const s=story(),p=progress(), kind={events:'Event',places:'Place',objects:'Object'}[view];
    const matches=s.local?notes(s,p).filter(e=>e.category===kind):s.evidence.filter(e=>e.category===kind&&e.chapter<=p);
    const label={events:'Events',places:'Places',objects:'Objects'}[view];
    const intro=s.local?'Your own labels on exact passages from unlocked source pages. These are reader notes, not verified story facts or AI conclusions.':`Documented ${label.toLowerCase()} from your unlocked chapters, with direct source links.`;
    return `<section class="evidence-category"><div class="workspace-header"><div><p class="tiny-label">THE READING ROOM / ${label.toUpperCase()}</p><h2>${label} in your story.</h2><p>${esc(intro)}</p></div>${storyPicker()}</div><div class="category-toolbar"><span>${matches.length} ${s.local?'reader-labeled passages':'sourced observations'}</span><button type="button" class="button-outline" data-view-inline="evidence">Search passages ↗</button></div>${matches.length?`<div class="evidence-list">${matches.map(e=>s.local?atlasCard(e):sourceCard(e)).join('')}</div>`:`<div class="empty-state"><div aria-hidden="true">✧</div><h3>No verified ${label.toLowerCase()} yet.</h3><p>${s.local?'Open your imported document, highlight a relevant passage, and save it under this category. Notes are not verified facts.':'Advance your reading position to reveal more, or browse the source observations.'}</p><button type="button" class="button-primary" data-view-inline="${s.local?'story':'evidence'}">${s.local?'Read and label a passage →':'Explore source passages →'}</button></div>`}</section>`;
  }
  function renderRecap(){
    const s=story(),p=progress();
    const evidence=s.evidence.filter(e=>e.chapter<=p);
    const cards=s.local?`<article class="recap-chapter"><span class="tiny-label">YOUR SOURCE · PAGE ${s.chapters[p-1].fromPage}</span><h3>${esc(s.chapters[p-1].title)}</h3><p>${esc((s.chapters[p-1].text||'').slice(0,560))}${s.chapters[p-1].text.length>560?'…':''}</p><button class="button-outline" data-view-inline="story">Read the source →</button></article>`:evidence.slice(-5).reverse().map(e=>`<article class="recap-chapter"><span class="tiny-label">${fmtChapter(e.chapter)} · ${esc(e.status)}</span><h3>${esc(e.headline)}</h3><p>${esc(e.note)}</p><blockquote>${esc(e.quote)}</blockquote><button class="button-outline" data-source-chapter="${e.chapter}">View source →</button></article>`).join('');
    const atlasRecap=s.local?notes(s,p).slice(-4).reverse().map(atlasCard).join(''):'';
    return `<section class="recap-section"><div class="workspace-header"><div><p class="tiny-label">YOUR STORY, SO FAR</p><h2>At your stopping point.</h2><p>${s.local?'The excerpt below is copied from the source text.':'A chronological set of authored, source-linked observations, not an AI-generated recap.'}</p></div>${storyPicker()}</div><div class="recap-status"><strong>${esc(s.title)}</strong><span>${p} / ${s.chapters.length} ${s.local?'sections':'chapters'} unlocked</span></div>${s.local&&atlas?'<div id="change-journal">'+recapChanges(s,p)+'</div>':''}<div class="recap-grid">${cards}${atlasRecap}</div></section>`;
  }
  function renderImportedStory(s,p) {
    const section=s.chapters[p-1], length=s.chapters.length;
    const unlocked=section.toPage;
    const pageNumber=Math.min(Math.max(1,state.activePage||section.fromPage),unlocked);
    const page=s.pages[pageNumber-1];
    const text=page?.text||'';
    return `<section aria-label="Imported document reader" class="imported-reader">
      <div class="reading-header"><div><p class="tiny-label">${s.caseStudy?'ORIGINAL FICTION':'YOUR PRIVATE DOCUMENT'} / SOURCE TEXT</p><h2>${esc(s.title)}</h2><p>${s.pages.length} pages · processed on your device · no AI interpretation</p></div>${storyPicker()}</div>
      <div class="import-reader-toolbar"><div><label for="local-section">Last completed section</label><select id="local-section">${s.chapters.map((c,i)=>`<option value="${i+1}" ${i+1===p?'selected':''}>Section ${i+1} · ${esc(c.title)}</option>`).join('')}</select></div><div class="progress-arrows"><button type="button" class="button-outline" data-set-progress="${p-1}" ${p===1?'disabled':''}>← Earlier section</button><button type="button" class="button-primary" data-set-progress="${p+1}" ${p===length?'disabled':''}>Unlock next section →</button></div></div>
      <div class="import-reader-progress"><span>YOUR SPOILER BOUNDARY</span><strong>Through ${sourceType()} page ${unlocked} of ${s.pages.length}</strong><div class="import-progress-track"><span style="width:${Math.round(unlocked/s.pages.length*100)}%"></span></div></div>
      <form id="page-jump-form" class="page-jump-form"><label for="page-jump-input">Go to a source ${sourceType()} page</label><input id="page-jump-input" type="number" min="1" max="${unlocked}" step="1" value="${pageNumber}" required><button type="submit" class="button-outline">Go to page →</button><small>Only pages 1–${unlocked} are unlocked</small></form>
      <article class="source-reading-page" tabindex="-1"><div class="source-reading-header"><div><p class="tiny-label">ORIGINAL ${sourceType().toUpperCase()} PAGE ${pageNumber} / ${s.pages.length}</p><h3>Page ${pageNumber}</h3></div><span>${text?'SOURCE TEXT':'IMAGE OR EMPTY PAGE'}</span></div><div class="source-reading-text">${text?esc(text):'<p>No selectable text was found on this page. The browser preview does not include OCR for scanned pages.</p>'}</div><p class="source-reading-caption">Extracted text may lose complex layouts. ${s.format==='Text'?'Text pages are numbered in blocks of up to 6,500 characters.':s.caseStudy?'This fictional example stays in this tab.':'Page citations refer to the uploaded file.'}</p></article>
      ${renderAtlasCapture(pageNumber)}
      <div class="pair-actions"><button class="button-outline" data-view-inline="trail">Browse clues</button><button class="button-outline" data-view-inline="compare">Compare saved passages (${notes(s,p).length}) →</button></div>
       <div class="reader-next-actions"><button type="button" class="button-outline" data-go-page="${pageNumber-1}" ${pageNumber===1?'disabled':''}>← Previous page</button><button type="button" class="button-outline" data-view-inline="evidence">Search source ↗</button><button type="button" class="button-primary" data-go-page="${pageNumber+1}" ${pageNumber===unlocked?'disabled':''}>Next page →</button></div>
    </section>`;
  }
  function renderImportedPeople(s,p) {
    const visible=s.people.filter(c=>c.first<=p);
    return `<section class="imported-analysis"><div class="workspace-header"><div><p class="tiny-label">REVIEW BEFORE TRUSTING</p><h2>Name suggestions, not invented biographies.</h2><p>These candidates come only from explicit family-language patterns in the uploaded text. They are not verified character identities.</p></div>${storyPicker()}</div><div class="review-note"><strong>${visible.length} name suggestion${visible.length===1?'':'s'} in your unlocked pages</strong><p>There is no cloud AI and no automatic identity merging. The original source wording appears below for you to judge.</p></div>${visible.length?`<div class="evidence-list">${s.evidence.filter(e=>e.chapter<=p).map(e=>sourceCard(e,true)).join('')}</div>`:`<div class="empty-state"><h3>No high-confidence suggestions yet.</h3><p>That's preferable to treating words like “So” or “Probably” as people. The source reader and passage search still work.</p></div>`}</section>`;
  }
  function renderImportedRelationships(s,p) {
    const entries=notes(s,p).filter(e=>e.category==='Relationship');
    return '<section class="imported-analysis"><div class="workspace-header"><div><p class="tiny-label">READER-LABELED SOURCE PASSAGES</p>'+
      '<h2>Connections worth revisiting.</h2><p>These are your notes, never inferred relationships or validated claims. Every item links to the original source page.</p></div>'+
      storyPicker()+'</div><div class="relationship-explainer"><span aria-hidden="true">◎</span><p><strong>Keep interpretations separate from evidence.</strong> A conversation or rumor does not establish a relationship. You decide what to label; this browser does not infer it.</p></div>'+
      (entries.length?'<div class="evidence-list">'+entries.map(atlasCard).join('')+'</div>':
        '<div class="empty-state"><h3>No reader-labeled connections yet.</h3><p>Open an unlocked page and save an exact quotation under Relationships.</p></div>')+
      '<button type="button" class="button-primary" data-view-inline="story">Read and label a passage →</button></section>';
  }
  function renderImportedEvidence(s,p) {
    const previous=state.answer;
    const output=previous?.localResults?.length?`<div class="answer-content"><span class="answer-status">LITERAL SOURCE MATCHES · NOT AI ANSWERS</span><h3>Matching source passages</h3><p>These results match complete search words. Results marked partial contain only some of your search terms. Every excerpt needs to be checked against the original page; matches are not answers.</p>${previous.localResults.map(e=>`<article class="source-card"><div class="source-card-top"><span class="tiny-label">${sourceType().toUpperCase()} PAGE ${e.page} · ${e.matchedTerms}/${e.totalTerms} TERMS MATCHED${e.exactPhrase?' · EXACT PHRASE':''}</span><span class="status-chip">${e.matchedTerms===e.totalTerms?'ALL TERMS':'PARTIAL MATCH'}</span></div><blockquote>${esc(e.quote)}</blockquote><button type="button" class="button-outline source-jump" data-source-page="${e.page}">Open ${sourceType()} page ${e.page} →</button></article>`).join('')}</div>`:previous?`<div class="answer-idle"><h3>No matching text in your unlocked pages.</h3><p>Try a distinctive name or phrase, or advance your reading point. This is literal search, not semantic AI inference.</p></div>`:`<div class="answer-idle"><span class="answer-glyph">⌕</span><h3>Search the pages you have read.</h3><p>Search names, objects or events. Results cite the exact source page they came from.</p></div>`;
    return `<section class="imported-analysis"><div class="workspace-header"><div><p class="tiny-label">EXACT SOURCE / PRIVATE BROWSER SEARCH</p><h2>Ask the source.</h2><p>Search through ${sourceType()} page ${s.chapters[p-1].toPage} of ${s.pages.length}. No questions or documents go to any server.</p></div>${storyPicker()}</div><div class="ask-layout"><div class="ask-card"><form id="ask-form"><label for="question-input">What would you like to find?</label><textarea id="question-input" maxlength="350" rows="3" placeholder="Example: Haymitch and Sid" required>${esc(state.query)}</textarea><button class="button-primary" type="submit">Search document ↗</button></form><div class="bottom-note">Search results are not AI answers. The full app's Ollama analysis is intentionally unavailable on this public site.</div></div><div class="answer-pane" role="status" aria-live="polite" tabindex="-1">${output}</div></div></section>`;
  }
  function focusAnswer(){const pane=qs('.answer-pane');if(pane){pane.focus({preventScroll:true});pane.scrollIntoView({block:'nearest',behavior:'auto'});}}
  function answerImportedQuestion(s,p,query) {
    const matches=window.BTL_LOCAL_ENGINE.findPassages(s,query,p);
    state.answer={localResults:matches};state.query=query;render();focusAnswer();
  }
  async function importDocument(file) {
    if(!file || state.importing)return;
    if(file.size===0){state.importMessage='The selected file is empty. Choose a PDF or text file containing readable text.';render();return;}
    if(file.size>40*1024*1024){state.importMessage='This file exceeds the 40 MB browser limit. Choose a smaller PDF or TXT file.';render();return;}
    if(!/\.(pdf|txt)$/i.test(file.name)){state.importMessage='This preview supports only PDFs with selectable text or plain .txt files.';render();return;}
    const currentToken=++importToken;
    const checkCancelled=()=>{if(currentToken!==importToken)throw Error('Import cancelled.');};
    state.importing=true;state.importMessage='Reading document locally…';render();
    let doc=null;
    try {
      let pages=[];
      if(/\.pdf$/i.test(file.name)) {
        const pdfjs=await import('./vendor/pdf.min.mjs');
        checkCancelled();
        pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href;
        const bytes=new Uint8Array(await file.arrayBuffer());
        checkCancelled();
        const task=pdfjs.getDocument({data:bytes,isEvalSupported:false});
        doc=await task.promise;
        checkCancelled();
        if(doc.numPages>800)throw Error('PDF exceeds the 800-page browser limit.');
        let extracted=0;
        for(let i=1;i<=doc.numPages;i++) {
          checkCancelled();
          const page=await doc.getPage(i);
          try {
            const content=await page.getTextContent();
            checkCancelled();
            const text=content.items.map(item=>(item.str||'')+(item.hasEOL?'\n':' ')).join('');
            extracted+=text.length;
            if(extracted>MAX_EXTRACTED_CHARACTERS)throw Error('Extracted text exceeds the 8 MB browser memory limit. Try a smaller document.');
            pages.push(text);
          } finally {page.cleanup();}
          if(i===1||i%20===0||i===doc.numPages){state.importMessage=`Processing PDF page ${i} of ${doc.numPages} locally…`;const status=qs('#import-status');if(status)status.textContent=state.importMessage;await new Promise(resolve=>setTimeout(resolve,0));}
        }
      } else {
        const text=(await file.text()).replace(/\r\n?/g,'\n');checkCancelled();
        if(text.length>MAX_EXTRACTED_CHARACTERS)throw Error('Text exceeds the 8 MB browser limit. Choose a smaller file.');
        const chunk=6500;for(let i=0;i<text.length;i+=chunk)pages.push(text.slice(i,i+chunk));
      }
      checkCancelled();
      const title=file.name.replace(/\.(pdf|txt)$/i,'').replace(/[_-]+/g,' ').trim();
      const book=window.BTL_LOCAL_ENGINE.build(title,pages);book.format=/[.]txt$/i.test(file.name)?'Text':'PDF';
      checkCancelled();
      stories.unshift(book);state.progress[book.id]=1;state.activePage=1;
      state.importMessage='Document ready · processed only in this browser tab.';
      state.importing=false;openStory(book.id);toast('Private document imported into this tab');
    }catch(err){
      if(currentToken===importToken){
        state.importing=false;
        const name=String(err?.name||'');
        const message=String(err?.message||err);
        state.importMessage=name==='PasswordException'||/password/i.test(message)?'This PDF is password-protected or encrypted. Unlock it locally before importing.':
          name==='InvalidPDFException'||/invalid pdf|missing pdf/i.test(message)?'This PDF appears damaged or invalid. Try opening and resaving it locally, then import again.':
          `Import unsuccessful: ${message}. Your document was not uploaded.`;
        render();
      }
    }finally{if(doc)try{await doc.destroy();}catch{}}
  }
  function answerQuestion(query){state.query=query;const s=story(),p=progress();if(s.local)return answerImportedQuestion(s,p,query);const normal=query.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();if(!normal){state.answer=null;render();return;}
    let match=s.qa.find(q=>q.prompt.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()===normal);
    if(!match){const tokens=normal.split(' ').filter(t=>t.length>2&&!stopwords.has(t));const ranked=s.qa.map(q=>({q,score:q.matches.reduce((a,m)=>a+(tokens.includes(m)?(['hid','disappear','related','sister','open','cabinet','signed','train','minutes','fast'].includes(m)?5:2):0),0)})).sort((a,b)=>b.score-a.score);if(ranked[0]?.score>=2)match=ranked[0].q;}
    if(match){if(match.chapter>p){state.answer={mode:'hidden',text:'Your completed chapters do not support an answer to this question yet. You can advance your reading progress when you decide to.'};}
      else {const e=s.evidence.find(x=>x.id===match.evidence&&x.chapter<=p); state.answer=e?{mode:'verified',heading:match.prompt,text:match.answer,e}:{mode:'none',text:'No linked source passage is available for that answer.'};}
    }else{
      const tokens=normal.split(' ').filter(t=>t.length>=4&&!stopwords.has(t));const indexed=s.evidence.filter(e=>e.chapter<=p).map(e=>({e,score:tokens.reduce((n,t)=>n+((e.quote+' '+e.headline+' '+e.note).toLowerCase().includes(t)?1:0),0)})).sort((a,b)=>b.score-a.score);
      if(tokens.length&&indexed[0]?.score>=Math.min(2,tokens.length))state.answer={mode:'match',heading:'Closest literal passage',text:'This is a search match, not a verified answer. Read the excerpt and decide whether it addresses your question.',e:indexed[0].e};
      else state.answer={mode:'none',text:'The completed sample passages do not establish an answer. Try one of the suggested questions, or use a person or object name in your search.'};
    }
    render();focusAnswer();
  }
  function toast(t){const el=qs('#toast');el.textContent=t;el.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('visible'),3000);}
  const themeOptions=qs('#theme-options');
  themeOptions.innerHTML=themeNames.map(([value,name,description,bg,fg])=>`<button type="button" data-theme-choice="${value}" aria-pressed="${state.theme===value}" class="theme-choice"><span class="theme-swatch" style="--preview-bg:${bg};--preview-accent:${fg}"></span><span><strong>${name}</strong><small>${description}</small></span><span class="theme-selected">${state.theme===value?'Selected':''}</span></button>`).join('');
  qs('#theme-launch').addEventListener('click',()=>qs('#theme-dialog').showModal());
  qs('#theme-close').addEventListener('click',()=>qs('#theme-dialog').close());
  themeOptions.addEventListener('click',e=>{const btn=e.target.closest('[data-theme-choice]');if(!btn)return;setTheme(btn.dataset.themeChoice);for(const b of qsa('[data-theme-choice]',themeOptions))b.querySelector('.theme-selected').textContent=b.dataset.themeChoice===state.theme?'Selected':'';qs('#theme-dialog').close();toast('Appearance updated');});
    qsa('[data-top-view]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.topView,true)));
  qs('#workspace-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-guide-view]');if(b)navigate(b.dataset.guideView,true);});
  qs('#sidebar-book-panel').addEventListener('change',e=>{if(e.target.id==='sidebar-story')openStory(e.target.value);if(e.target.id==='sidebar-position')changeProgress(Number(e.target.value));});
  qs('#sidebar-book-panel').addEventListener('click',e=>{if(e.target.closest('[data-sidebar-read]'))navigate('story',true);if(e.target.closest('[data-sidebar-import]')){navigate('library');qs('#book-upload')?.click();}const remove=e.target.closest('[data-remove-story]');if(remove)removeImported(remove.dataset.removeStory);});
  qsa('[data-text-adjust]').forEach(btn=>btn.addEventListener('click',()=>{readerSize=btn.dataset.textAdjust==='0'?100:Math.min(145,Math.max(85,readerSize+Number(btn.dataset.textAdjust)*10));document.documentElement.style.setProperty('--reading-scale',readerSize+'%');}));
  qsa('.nav-item').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.view,true)));
  qs('#theme-select').addEventListener('change',e=>{setTheme(e.target.value);toast('Room appearance updated');});
  qs('#reset-demo').addEventListener('click',()=>{
    if(!window.confirm('Reset the demo and remove every imported document from this tab?'))return;
    importToken++;state.importing=false;for(let i=stories.length-1;i>=0;i--)if(stories[i].local){delete state.progress[stories[i].id];stories.splice(i,1);}
    for(const s of stories)state.progress[s.id]=1;state.storyId=stories[0].id;state.activePage=1;state.person=null;state.answer=null;state.query='';state.importMessage='All imports cleared from this tab.';setTheme('amethyst');persist();navigate('library',true);toast('Demo reset and imported documents cleared');
  });
  qs('#view-content').addEventListener('change',ev=>{if(ev.target.id==='clue-mode'){selectClue();return;}
    if(ev.target.id==='compare-since'){
      qs('#change-journal').innerHTML=recapChanges(story(),progress(),Number(ev.target.value));qs('#compare-since').focus();return;
    }
    const form=ev.target.form;
    if(form?.dataset?.comparisonForm==='0'&&['first','second'].includes(ev.target.name)){
      refreshPreview(form);return;
    }
    if(ev.target.id==='story-pick')openStory(ev.target.value);if(ev.target.id==='local-section')changeProgress(Number(ev.target.value));if(ev.target.id==='book-upload')importDocument(ev.target.files?.[0]);});
  qs('#view-content').addEventListener('submit',ev=>{if(ev.target.dataset?.comparisonForm){ev.preventDefault();saveComparison(ev.target);return;}
    if(ev.target.id==='atlas-form'){
      ev.preventDefault();
      const s=story(),p=progress();
      try {
        if(!window.BTL_STORY_ATLAS)throw Error('Story Atlas could not be loaded. Reload this page and retry.');
        window.BTL_STORY_ATLAS.add(s,p,{
          page:Number(ev.target.dataset.atlasPage),
          category:qs('#atlas-category')?.value,
          label:qs('#atlas-label')?.value,
          quote:qs('#atlas-quote')?.value,
          start:qs('#atlas-quote')?.dataset?.selected===qs('#atlas-quote')?.value ? Number(qs('#atlas-quote').dataset.start) : undefined
        });
        render();toast('Source-linked note saved in this tab');
      } catch(err) {
        const status=qs('#atlas-status');
        if(status)status.textContent=String(err.message||err);
      }
      return;
    }
    if(ev.target.id==='page-jump-form'){ev.preventDefault();const n=Number(qs('#page-jump-input')?.value);if(Number.isInteger(n))goToPage(n);return;}if(ev.target.id!=='ask-form')return;ev.preventDefault();const input=qs('#question-input');if(input)answerQuestion(input.value.trim());});
  qs('#view-content').addEventListener('click',ev=>{
    const btn=ev.target.closest('button');if(!btn)return;
    const {trace,readClue,followNote,followSource,useClue:use,trailIndex}=btn.dataset;
    if(btn.dataset.openTrace){navigate('trail');selectClue(btn.dataset.openTrace);return;}
    if(trailIndex){(qs('.clue-row[aria-current="true"]')||qs('#clue-search'))?.focus();return;}
    if(trace){selectClue(trace);return;}
    if(readClue||use||followNote||followSource){
      const pairId=followSource?Number(btn.closest('[data-pair]').dataset.pair):0;
      const a=atlas.trail(story(),progress()).find(n=>
        followNote?n.labels.some(l=>l.id===followNote):followSource?
          n.links.some(l=>l.id===pairId&&l.side===Number(followSource)):n.id===(readClue||use));
      if(!a)return;
      if(use)useClue(a);
      else if(readClue){
        readOccurrence(story(),a);
        const back=document.createElement('button');
        back.type='button';back.className='button-outline';back.dataset.openTrace=a.id;
        back.textContent='← Return to this clue';qs('.source-reading-page').append(back);
      }
      else {navigate('trail');selectClue(a.id);}
      return;
    }
    if(btn.dataset.case){openCase();return;}
    if(btn.dataset.reviewPair){navigate('compare');focusPair(Number(btn.dataset.reviewPair));return;}
    if(btn.dataset.exactSource){openExact(btn);return;}
    if(btn.dataset.deletePair){
      const card=btn.closest('[data-pair]');
      if(window.confirm('Delete this comparison and every revision in this tab?')){
        try{
          atlas.revise(story(),progress(),Number(btn.dataset.deletePair),Number(card.dataset.revision),{remove:true,confirm:true});
          render();qs('#page-title').focus();toast('Comparison deleted');
        }catch(err){card.lastElementChild.textContent=err.message;}
      }
      return;
    }
    if(btn.dataset.atlasRemove){
      if(window.confirm('Remove this reader note? Saved comparisons keep their own copies of the passages.')){
        window.BTL_STORY_ATLAS?.remove(story(),btn.dataset.atlasRemove);
        render();toast('Reader note removed');
      }
      return;
    }
    if(btn.hasAttribute?.('data-atlas-selection')){
      const selected=window.getSelection?.();
      const region=qs('.source-reading-text');
      const status=qs('#atlas-status');
      if(!selected||!region?.contains?.(selected.anchorNode)||!region?.contains?.(selected.focusNode)){
        if(status)status.textContent='Select text from the source page above first.';
        return;
      }
      const quote=selected.toString().trim();
      const field=qs('#atlas-quote');
      if(quote.length<12||quote.length>420){
        if(status)status.textContent='Highlight a passage of 12–420 characters.';
      }else if(field){
        field.value=quote;
        if(selected.rangeCount){
          const range=selected.getRangeAt(0),prefix=document.createRange();
          prefix.selectNodeContents(region);prefix.setEnd(range.startContainer,range.startOffset);
          field.dataset.selected=quote;
          field.dataset.start=String(prefix.toString().length+selected.toString().indexOf(quote));
        }
        if(status)status.textContent='Passage copied into the form; add a category and label.';
        field.focus();
      }
      return;
    }
    if(btn.hasAttribute?.('data-import-trigger')){qs('#book-upload')?.click();return;}
    if(btn.hasAttribute?.('data-cancel-import')){importToken++;state.importing=false;state.importMessage='Import cancelled. No document was saved.';render();return;}
    if(btn.dataset.removeStory){removeImported(btn.dataset.removeStory);return;}
    if(btn.dataset.goPage){goToPage(Number(btn.dataset.goPage));return;}
    if(btn.dataset.sourcePage){goToPage(Number(btn.dataset.sourcePage));return;}
    if(btn.hasAttribute?.('data-expand-import')){state.localExpanded=true;render();return;}
    if(btn.dataset.openStory){openStory(btn.dataset.openStory);return;}
    if(btn.dataset.viewInline){navigate(btn.dataset.viewInline,true);return;}
    if(btn.dataset.setProgress){changeProgress(Number(btn.dataset.setProgress));return;}
    if(btn.dataset.person){state.person=btn.dataset.person;render();return;}
    if(btn.dataset.question){const q=story().qa.find(q=>q.id===btn.dataset.question);if(q)answerQuestion(q.prompt);return;}
    if(btn.dataset.sourceChapter){const c=Number(btn.dataset.sourceChapter);if(story().local){changeProgress(c);navigate('story',true);return;}state.view='story';render();const el=qs(`#chapter-${c}`);if(el){el.classList.add('focused-source');el.scrollIntoView({block:'center',behavior:'smooth'});el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}return;}
  });
  qs('#page-title').setAttribute('tabindex','-1');
  setTheme(state.theme);render();
  if(window.location?.hash==='#case')openCase();
  if(window.location?.hash==='#trail'){openCase();navigate('trail',true);}
})();
