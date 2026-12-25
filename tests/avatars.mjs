import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=p=>fs.readFileSync(new URL('../extension/'+p,import.meta.url),'utf8');
const selector=':is(.card-container,.thread-card-container)';
const cards=[], observers=new Set(), topics=new Map(), listeners=new Map();
let styleReads=0, scans=0, writes=0, forced=false, callback, disconnects=0, registrations=0;
const make=(text,valid=true,colour='rgb(70, 160, 100)',dummy=false)=>{
  const attrs=new Map(),props=new Map();
  const card={nodeType:1,isConnected:true,querySelector(s){return valid&&s==='.thread-card-row .sender'?this.sender:valid&&s==='.account-indicator'?this.marker:null},
    getAttribute:k=>k==='style'?[...props].map(([k,v])=>`${k}:${v}`).join(';'):attrs.get(k)??null,
    hasAttribute:k=>attrs.has(k),setAttribute:(k,v)=>{writes++;attrs.set(k,v)},removeAttribute:k=>attrs.delete(k),
    matches:s=>s===selector,closest:s=>s===selector?card:s==='tr[data-properties~=dummy]'&&dummy?card:null,
    style:{getPropertyValue:k=>props.get(k)||'',setProperty:(k,v)=>{props.set(k,v);writes++},removeProperty:k=>props.delete(k)}};
  card.sender={nodeType:1,textContent:text,closest:s=>s===selector?card:null,matches:s=>s==='.sender,.account-indicator'};
  card.marker={nodeType:1,colour,style:{},closest:s=>s===selector?card:null,matches:s=>s==='.sender,.account-indicator'};
  cards.push(card);return card;
};
const a=make('Alex Morgan <alex@example.com>'),b=make('support.team@example.com',true,'rgb(90, 130, 210)'),c=make('Mozilla'),d=make('李 小龍'),e=make('Group heading',false),f=make(''),dummy=make('Group dummy',true,'rgb(0, 0, 0)',true);
const tree={addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k),nodeType:1,contains:x=>cards.includes(x),querySelectorAll:()=>{scans++;return cards.filter(x=>x.isConnected)},closest:()=>null};
const media={get matches(){return forced},addEventListener:(k,f)=>listeners.set('media',f),removeEventListener:()=>listeners.delete('media')};
const view={matchMedia:()=>media,CSS:{supports:()=>true},getComputedStyle:m=>{styleReads++;return {backgroundColor:m.colour,getPropertyValue:()=>''}},MutationObserver:class{constructor(cb){callback=cb;}observe(t,opts){assert.equal(t,tree);assert(opts.attributeFilter.includes('data-pk-initial'));observers.add(this)}disconnect(){observers.delete(this);disconnects++;}},addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};
const doc={documentURI:'about:3pane',readyState:'complete',defaultView:view,getElementById:id=>id==='threadTree'?tree:null,querySelector:()=>null,querySelectorAll:s=>s==='[data-pk-initial]'?cards.filter(x=>x.hasAttribute('data-pk-initial')):s.includes('card-container')?cards:[],addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:k=>listeners.delete(k)};
const win={document:{getElementById:()=>({currentAbout3Pane:{document:doc},tabInfo:[]})}};
const sheets=new Set(),service={sheetRegistered:u=>sheets.has(u),loadAndRegisterSheet:u=>{registrations++;sheets.add(u)},unregisterSheet:u=>sheets.delete(u)};
const ctx=vm.createContext({ExtensionCommon:{ExtensionAPI:class{}},Cc:{'@mozilla.org/content/style-sheet-service;1':{getService:()=>service}},Ci:{nsIStyleSheetService:{USER_SHEET:1}},Services:{io:{newURI:x=>x},wm:{getEnumerator:()=>[win]},obs:{addObserver:(o,t)=>topics.set(t,o),removeObserver:(o,t)=>topics.delete(t)}},Cu:{reportError:e=>{throw Error(String(e))}}});
vm.runInContext(source('api/implementation.js'),ctx);const instance=vm.runInContext('new nativeStyle()',ctx),api=instance.getAPI({extension:{rootURI:{resolve:x=>x}}}).nativeStyle;
const initial=x=>x.getAttribute('data-pk-initial'),colour=x=>x.style.getPropertyValue('--pk-avatar-account');
await api.setEnabled(true);await api.setAppearance('obsidian','blue',true,[],10);
assert.deepEqual([a,b,c,d,e,f,dummy].map(initial),['AM','ST','M','李小',null,null,null]);assert.equal(styleReads,0);assert.equal(scans,1);assert.equal(observers.size,1);
let before=registrations;await api.setAppearance('obsidian','blue',true,[],10);assert.equal(registrations,before);assert.equal(scans,1);
listeners.get('pagehide')({target:{documentURI:'about:message'}});assert.equal(initial(a),'AM');assert.equal(observers.size,1);
a.removeAttribute('data-pk-initial');callback([{type:'attributes',attributeName:'data-pk-initial',target:a}]);assert.equal(initial(a),'AM');
let stableWrites=writes;callback([{type:'attributes',attributeName:'data-pk-initial',target:a}]);assert.equal(writes,stableWrites);
b.removeAttribute('data-pk-initial');listeners.get('select')();assert.equal(initial(b),'ST');assert.equal(scans,2);
a.sender.textContent='Jamie Taylor';callback([{type:'characterData',target:{nodeType:3,parentElement:a.sender}}]);assert.equal(initial(a),'JT');assert.equal(scans,2);
const newCard=make('New Sender');callback([{type:'childList',target:tree,addedNodes:[newCard]}]);assert.equal(initial(newCard),'NS');assert.equal(scans,2);
await api.setAppearance('obsidian','blue',true,['avatar-account'],10);assert.equal(colour(a),'rgb(70, 160, 100)');assert.equal(colour(b),'rgb(90, 130, 210)');assert(sheets.has('presets/avatar-account.css'));
let reads=styleReads;a.marker.colour='rgb(200, 90, 130)';callback([{type:'attributes',attributeName:'style',target:a.marker}]);assert.equal(colour(a),'rgb(200, 90, 130)');assert.equal(styleReads-reads,1);
reads=styleReads;let oldWrites=writes;callback([{type:'attributes',attributeName:'style',target:a}]);assert.equal(styleReads,reads);assert.equal(writes,oldWrites);
a.marker.colour='rgba(0, 0, 0, 0)';callback([{type:'attributes',attributeName:'style',target:a.marker}]);assert.equal(colour(a),'');
await api.setAppearance('obsidian','blue',true,[],10);assert(cards.every(x=>!colour(x)));assert(!sheets.has('presets/avatar-account.css'));
forced=true;listeners.get('media')();assert(cards.every(x=>!initial(x)));forced=false;listeners.get('media')();assert.equal(initial(a),'JT');
await api.setAppearance('obsidian','blue',false,[],10);assert(disconnects);assert.equal(observers.size,0);assert.equal(topics.size,0);assert.equal(listeners.size,0);assert(cards.every(x=>!initial(x)&&!colour(x)));
const css=source('native.css');assert.match(css,/data-pk-initial\]::before\s*\{[^}]*position:absolute/);assert(!/data-pk-initial[^{}]*account-indicator[^{}]*\{/.test(css));assert(!/TYPE_REPEATING_SLACK|initWithCallback/.test(source('api/implementation.js')));assert.match(css,/#quotaPanel:not\(\.alert-critical\) #quotaMeter/);assert.match(css,/notification-message\[value="remoteContent"\]/);assert(!/notification-message\[value="maybeScam"\]/.test(css));
console.log('PASS: event-driven initial rendering, row recycling, immediate expansion, account colour changes, neutral mode, unknown/group rows, forced colours, cleanup, no polling and critical warning preservation');
