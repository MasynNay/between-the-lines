'use strict';
// Synthetic source-only verification for the browser Story Atlas. No private books.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=relative=>fs.readFileSync(path.join(root,relative),'utf8');
const source=vm.createContext({window:{},console,Date});
vm.runInContext(read('demo/import-engine.js'),source);
vm.runInContext(read('demo/atlas-engine.js'),source);
const engine=source.window.BTL_LOCAL_ENGINE,atlas=source.window.BTL_STORY_ATLAS;
const page1='A copper key was discovered by Sid in the empty lighthouse office. '+ 'The station guard wrote everything down. '.repeat(4);
const page2='Rosa reported that the north gate had been locked before sunrise. '+ 'A distant bell rang again. '.repeat(4);
const book=engine.build('An entirely invented test file',[page1,page2]);
const note={page:1,category:'Object',label:'Reader note on the key',quote:'A copper key was discovered by Sid in the empty lighthouse office.'};
assert.equal(atlas.visible(book,1).length,0);
assert.throws(()=>atlas.add(book,1,{...note,page:2,quote:'Rosa reported that the north gate had been locked before sunrise.'}),/beyond your current reading/);
assert.throws(()=>atlas.add(book,1,{...note,quote:'A quotation that does not appear anywhere on this source page.'}),/not found/);
assert.throws(()=>atlas.add(book,1,{...note,category:'Person'}),/category/);
assert.throws(()=>atlas.add(book,1,{...note,quote:'short'}),/12/);
const saved=atlas.add(book,1,note);
assert.equal(saved.page,1);
assert.equal(saved.id,'atlas-1');
assert.equal(atlas.visible(book,1,'Object').length,1);
assert.throws(()=>atlas.add(book,1,note),/already saved/);
const later=atlas.add(book,2,{page:2,category:'Relationship',label:'Reader hypothesis, not a fact',quote:'Rosa reported that the north gate had been locked before sunrise.'});
assert.equal(atlas.visible(book,1).length,1,'Rewinding hides later notes');
assert.equal(atlas.visible(book,2).length,2);
assert.equal(atlas.visible(book,2,'Event').length,0);
assert.equal(atlas.remove(book,later.id),true);
assert.equal(atlas.remove(book,later.id),false);
assert.equal(atlas.visible(book,2).length,1);
assert.throws(()=>atlas.visible(book,999),/valid imported/);
assert.throws(()=>atlas.add({local:false,chapters:[],pages:[]},1,note),/valid imported/);
// Browser simulation: the same delegated form and nav handlers used in production.
class E {
  constructor(id=''){this.id=id;this.dataset={};this.attrs={};this.listeners={};this.innerHTML='';this.textContent='';this.value='';this.classList={toggle(){},add(){}};this.style={setProperty(){}};}
  addEventListener(t,f){this.listeners[t]=f;}
  querySelectorAll(){return [];}
  querySelector(){return new E();}
  showModal(){}
  close(){}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  focus(){}
  scrollIntoView(){}
}
const names=['#page-eyebrow','#page-title','#page-description','#progress-summary','#view-content','#theme-select','#reset-demo','#toast','#question-input','.answer-pane','#sidebar-book-panel','#workspace-tabs','#theme-options','#theme-dialog','#theme-launch','#theme-close','#atlas-category','#atlas-label','#atlas-quote','#atlas-status'];
const els=Object.fromEntries(names.map(n=>[n,new E(n)]));
const nav=['library','story','people','relationships','evidence'].map(v=>{const e=new E();e.dataset.view=v;return e;});
const local=new Map();
const doc={documentElement:{dataset:{},style:{setProperty(){}}},querySelector(s){return els[s]||new E(s);},querySelectorAll(s){return s==='.nav-item'||s==='[data-view].nav-item'?nav:[];}};
const win={confirm(){return true;}};
const ctx=vm.createContext({window:win,document:doc,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},console,Date,setTimeout(){return 1;},clearTimeout(){}});
for(const f of ['demo/data.js','demo/import-engine.js','demo/atlas-engine.js','demo/demo.js'])vm.runInContext(read(f),ctx,{filename:f});
const output=()=>els['#view-content'].innerHTML;
const navto=name=>els['#workspace-tabs'].listeners.click({target:{closest:()=>({dataset:{guideView:name}})}});
const click=dataset=>els['#view-content'].listeners.click({target:{closest:()=>({dataset})}});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
  const exactFirst='A pearl compass was placed under the reading desk in the harbor office.';
  const exactSecond='Mara described a meeting by the lighthouse on the next morning.';
  const firstPart=(exactFirst+' The original book has many ordinary written observations. '.repeat(160)).slice(0,6500).padEnd(6500,' ');
  const prose=firstPart+exactSecond+' There are several more words on this second page of our invented test book. '.repeat(3);
  const file={name:'Atlas_private.txt',size:prose.length,async text(){return prose;}};
  els['#view-content'].listeners.change({target:{id:'book-upload',files:[file]}});
  await tick();await tick();
  assert.match(output(),/Save a passage to your Story Atlas/);
  assert.match(output(),/ORIGINAL TEXT PAGE 1/);
  assert.doesNotMatch(output(),/Mara described a meeting/);
  // No future-page text can be saved on a page 1 form.
  els['#atlas-category'].value='Event';
  els['#atlas-label'].value='Invented future note';
  els['#atlas-quote'].value=exactSecond;
  els['#view-content'].listeners.submit({target:{id:'atlas-form',dataset:{atlasPage:'1'}},preventDefault(){}});
  assert.match(els['#atlas-status'].textContent,/Quotation not found/);
  navto('events');assert.doesNotMatch(output(),/Invented future note/);
  navto('story');
  els['#atlas-category'].value='Object';
  els['#atlas-label'].value='<img src=x onerror=alert(1)> Compass';
  els['#atlas-quote'].value=exactFirst;
  els['#view-content'].listeners.submit({target:{id:'atlas-form',dataset:{atlasPage:'1'}},preventDefault(){}});
  navto('objects');
  assert.match(output(),/pearl compass/i);
  assert.match(output(),/&lt;img src=x onerror=alert\(1\)&gt;/,'user label must be escaped');
  assert.doesNotMatch(output(),/<img src=x onerror/);
  assert.match(output(),/Open Text page 1/);
  assert.match(output(),/READER NOTE/i);
  const store=local.get('btl.public.demo.v1');
  assert.ok(!store.includes(exactFirst),'private quotations must not enter persistent browser storage');
  assert.ok(!store.includes('Compass'),'user annotation labels must not persist');
  navto('story');
  click({setProgress:'2'});
  assert.match(output(),/ORIGINAL TEXT PAGE 2/);
  els['#atlas-category'].value='Relationship';
  els['#atlas-label'].value='An attributed meeting';
  els['#atlas-quote'].value=exactSecond;
  els['#view-content'].listeners.submit({target:{id:'atlas-form',dataset:{atlasPage:'2'}},preventDefault(){}});
  navto('relationships');
  assert.match(output(),/An attributed meeting/);
  click({sourcePage:'2'});
  assert.match(output(),/ORIGINAL TEXT PAGE 2/);
  click({setProgress:'1'});
  navto('relationships');assert.doesNotMatch(output(),/An attributed meeting/);
  navto('story');click({setProgress:'2'});navto('relationships');
  assert.match(output(),/An attributed meeting/);
  click({atlasRemove:'atlas-2'});
  assert.doesNotMatch(output(),/An attributed meeting/);
  assert.match(output(),/No reader-labeled connections yet/);
  els['#reset-demo'].listeners.click();
  assert.ok(!output().includes('Atlas private'));
  assert.ok(!local.get('btl.public.demo.v1').includes(exactFirst));
  click({case:'crossing'});
  assert.match(output(),/The Last Crossing/);
  assert.match(output(),/Was the lamp lit/);
  assert.doesNotMatch(output(),/brass tag|eleven fifty-five/);
  click({setProgress:'3'});
  assert.match(output(),/brass tag/);
  navto('trail');
  assert.match(output(),/Used more than once .1./);
  assert.match(output(),/Brass clock tag/);
  assert.match(output(),/3 of 3 passages/);
  navto('compare');
  const form={dataset:{comparisonForm:'1',revision:'1'},elements:{
    title:{value:'<img onerror=bad>'},note:{value:'<script>FINAL_NOTE</script>'},judgment:{value:'distinct'}
  }};
  els['#view-content'].listeners.submit({target:form,preventDefault(){}});
  assert.match(output(),/Revision history \(2\)/);
  assert.match(output(),/&lt;script&gt;FINAL_NOTE/);
  assert.doesNotMatch(output(),/<img onerror|<script>/);
  navto('recap');assert.match(output(),/Accounts conflict/);assert.match(output(),/Different events/);
  click({setProgress:'2'});
  for(const v of ['compare','trail','recap','events','story']){
    navto(v);assert.doesNotMatch(output(),/FINAL_NOTE|brass tag|Brass clock tag|Which clock|eleven fifty-five|Different events<\/strong>/);
  }
  navto('trail');assert.match(output(),/Used more than once .0./);
  assert.match(output(),/2 of 2 passages/);
  navto('compare');assert.match(output(),/Revision history \(1\)/);
  click({setProgress:'1'});assert.doesNotMatch(output(),/postcard from the ferryman|Was the lamp lit/i);
  assert.doesNotMatch(JSON.stringify([...local]),/FINAL_NOTE|case-crossing|local-|brass tag/);
  els['#reset-demo'].listeners.click();assert.doesNotMatch(output(),/Resume the case/);
  console.log('PASS: interactive mystery, note escaping, journal, rewind and no local persistence');
  console.log('PASS: Story Atlas pure validation, integration, citation navigation, spoiler rewind, XSS escaping, memory-only notes, removal and reset');
})().catch(err=>{console.error(err);process.exitCode=1;});

// C252. Verify identical text at different offsets and the reading point
// where an interpretation was made, independent of the cited page.
{
  const phrase='The signal went dark at the pier.';
  const repeated='🌊 '+phrase+' Near the bend, once more: '+phrase;
  const doc=engine.build('Signal',[repeated,page2,page1]);
  const capture={page:1,category:'Event',label:'Signal',quote:phrase};
  assert.throws(()=>atlas.add(doc,1,capture),/Highlight/);
  assert.throws(()=>atlas.add(doc,1,{...capture,start:2}),/occurrence/);
  const a=atlas.add(doc,1,{...capture,start:repeated.indexOf(phrase)});
  const b=atlas.add(doc,1,{...capture,start:repeated.lastIndexOf(phrase)});
  const future=atlas.add(doc,3,{...capture,start:a.start,category:'Object',label:'SECRET LABEL'});
  assert.equal(atlas.visible(doc,1).length,2);
  const input={first:a.id,second:b.id,title:'What happened?',judgment:'unclear',note:'First impression'};
  for(const invalid of [{second:a.id},{second:future.id},{note:'x'.repeat(801)},{judgment:'constructor'},{title:' '}])
    assert.throws(()=>atlas.save(doc,1,{...input,...invalid}));
  const id=atlas.save(doc,1,input);
  assert.throws(()=>atlas.save(doc,1,{...input,first:b.id,second:a.id}),/already/);
  assert.equal(atlas.comparisons(doc,1)[0].sources[1].start,repeated.lastIndexOf(phrase));
  atlas.remove(doc,a.id);
  assert.equal(atlas.comparisons(doc,1).length,1);
  atlas.revise(doc,2,id,1,{...input,judgment:'conflict',note:'Second impression'});
  atlas.revise(doc,3,id,2,{...input,judgment:'distinct',note:'PRIVATE ENDING'});
  atlas.revise(doc,3,id,3,{...input,judgment:'distinct',note:'PRIVATE REFINEMENT'});
  assert.equal(atlas.changes(doc,3,1)[0].updates,3);
  assert.equal(atlas.changes(doc,3,1)[0].before.note,'First impression');
  assert.equal(atlas.changes(doc,3,2)[0].before.note,'Second impression');
  assert.equal(atlas.changes(doc,1,0)[0].before,undefined);
  assert.throws(()=>atlas.changes(doc,1,1));
  assert.throws(()=>atlas.comparisons(doc,4));
  assert.doesNotMatch(JSON.stringify(atlas.changes(doc,2,1)),/PRIVATE/);
  assert.doesNotMatch(JSON.stringify(atlas.comparisons(doc,1)),/Second|PRIVATE/);
  for(const payload of [input,{remove:true,confirm:true}])
    assert.throws(()=>atlas.revise(doc,1,id,1,payload),/latest/);
  assert.throws(()=>atlas.revise(doc,3,id,3,input),/latest/);
  assert.throws(()=>atlas.revise(doc,3,id,4,{remove:true}),/Confirm/);
  doc.pages[0].text=repeated.slice(1);
  assert.equal(atlas.comparisons(doc,3).length,0);
  doc.pages[0].text=repeated;
  atlas.revise(doc,3,id,4,{remove:true,confirm:true});
  assert.equal(atlas.comparisons(doc,3).length,0);
  assert.equal(atlas.comparisons(book,2).length,0);
  console.log('PASS: repeated offsets, independent sources, rewind, stale edits, interval history and deletion');
}

// One occurrence can be labeled more than once. A partial overlap matters,
// but it is neither another link nor an exact match.
{
  const a='A bronze compass pointed north.';
  const b='Another inscription appeared at dawn.';
  const c='A bell began to ring on the quay.';
  const doc=engine.build('Fiction',[a+b+c,a+' A later account changed the story.']);
  const add=(quote,label,section=1,page=1,category='Place')=>
    atlas.add(doc,section,{page,category,quote,label});
  const first=add(a,'North quay');
  const second=add(b,'Inscription');
  const third=add(c,'Bell');
  add(a.slice(3),'Compass',1,1,'Object');
  const copy=add(a,'Second label',1,1,'Object');
  const future=add(a,'HIDDEN NOTE',2,1,'Relationship');
  const echo=add(a,'Another telling',2,2);
  const connect=(x,y,title,through=1)=>atlas.save(doc,through,{first:x.id,second:y.id,title,judgment:'unclear',note:''});
  const pair=connect(first,third,'Bell sighting');
  connect(second,copy,'A tide report');
  connect(future,echo,'HIDDEN QUESTION',2);
  let nodes=atlas.trail(doc,1);
  assert.equal(nodes.length,4);
  assert.equal(nodes[0].labels.length,2);
  assert.equal(nodes[0].links.length,2);
  assert.equal(nodes[0].links.filter(l=>l.side===1).length,1);
  assert.equal(nodes[0].overlaps.length,1);
  assert.equal(nodes[1].overlaps[0],nodes[0].id);
  assert.equal(nodes[2].overlaps.length,0,'adjacent spans have no shared word');
  assert.equal(atlas.trailFilter(nodes,'overlap','').length,2);
  assert.equal(atlas.trailFilter(nodes,'shared','TIDE').length,1);
  assert.equal(atlas.trailFilter(nodes,'unused','compass').length,1);
  assert.equal(atlas.trailFilter(nodes,'all','hidden').length,0);
  assert.doesNotMatch(JSON.stringify(nodes),/HIDDEN/);
  const later=atlas.trail(doc,2);
  assert.equal(later.length,5);
  assert.equal(later[0].links.length,3);
  assert.equal(later.at(-1).overlaps.length,0);
  assert.equal(later.at(-1).page,2);
  assert.equal(atlas.trailFilter(later,'all','relationship').length,1);
  atlas.remove(doc,third.id);
  assert.equal(atlas.trail(doc,1).at(-1).labels.length,0,'pair keeps a quote after its label is removed');
  atlas.revise(doc,1,pair,1,{remove:true,confirm:true});
  assert.equal(atlas.trail(doc,1).length,3,'last copy of a deleted passage disappears');
  assert.equal(atlas.trailFilter(atlas.trail(doc,1),'shared','').length,0);
  assert.throws(()=>atlas.trail(doc,3));
  assert.throws(()=>atlas.trail({...doc,local:false},1));
  assert.equal(atlas.trail(engine.build('Other book',[a+b+c]),1).length,0);
  console.log('PASS: clue group identity, overlaps, reading order, hidden edges, filters, label and pair deletion');
}
