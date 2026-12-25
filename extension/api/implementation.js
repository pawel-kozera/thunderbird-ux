var nativeStyle = class extends ExtensionCommon.ExtensionAPI {
  getAPI(context) {
    const service = () => Cc['@mozilla.org/content/style-sheet-service;1'].getService(Ci.nsIStyleSheetService);
    const type = Ci.nsIStyleSheetService.USER_SHEET;
    const uri = path => Services.io.newURI(context.extension.rootURI.resolve(path));
    const set = (path,enabled) => { const s=service(),u=uri(path);const active=s.sheetRegistered(u,type);if(enabled&&!active)s.loadAndRegisterSheet(u,type);if(!enabled&&active)s.unregisterSheet(u,type);return s.sheetRegistered(u,type); };
    const palettes=['graphite','midnight','porcelain','obsidian'];
    const accents=['blue','teal','violet','amber'];
    const extras=['icons','square','borders','separators','no-markers','reduced-motion','quiet-header','compose-send','compact-folders','scrollbars','marker-dots','compact-actions','quiet-count','wide-search','unread-dot','compose-studio','recipient-pills','attachment-studio','calendar-studio','minimal-tabs','responsive-workspace','contacts-studio','avatar-account'];
    const convPaths=['conversations/base.css',...palettes.map(x=>`conversations/${x}.css`),...accents.flatMap(x=>['','-light','-dark'].map(y=>`conversations/accent-${x}${y}.css`)),...Array.from({length:9},(_,i)=>`conversations/radius-${i*2}.css`),'conversations/borders.css','conversations/reduced-motion.css'];
    const paths=[...convPaths,...extras.map(x=>`presets/${x}.css`),...Array.from({length:9},(_,i)=>`presets/radius-${i*2}.css`),...palettes.map(x=>`presets/${x}.css`),...accents.flatMap(x=>['','-light','-dark'].map(y=>`presets/accent-${x}${y}.css`))];
    this.clearSheets=()=>{for(const path of paths)set(path,false);set('native.css',false);};
    // Optional, bounded styling of known Conversations UI shadow roots. No mail data or commands.
    const convDocs=new Map(); let observingConversations=false;
    const isConversation=doc=>!!doc&&/^chrome:\/\/conversations\/content\/experiment-api\/stub\.html(?:\?|$)/.test(doc.documentURI||'');
    const shadowStyles={
      'conversation-header':`.conversationHeaderWrapper{box-shadow:none!important}.conversationHeader{background-color:var(--pk-paper)!important;color:var(--pk-text)!important;border:0!important;padding:10px 12px!important;gap:10px;align-items:center;flex-wrap:wrap}.actions{margin-inline-start:auto}`,
      'linkified-subject':`.subject{font-size:1.15rem!important;font-weight:650!important;line-height:1.5!important;height:auto!important;min-height:1.5em;color:var(--pk-text)!important}.subject .link{color:var(--pk-accent)!important}`,
      'conv-actions-buttons':`.actions-button:not([hidden]):not(.hidden){border-color:transparent!important;border-radius:var(--pk-control-radius)!important;min-width:30px;min-height:28px;color:var(--pk-muted)!important}.actions-button.unread{color:var(--pk-accent)!important}.actions-button:not(:disabled):hover{background-color:var(--pk-hover)!important;color:var(--pk-text)!important}.actions-button:focus-visible{outline:2px solid var(--pk-accent)!important;outline-offset:-2px}svg-icon::part(svg){width:16px;height:16px;vertical-align:middle}`,
      'conversation-footer':`.bottom-links{padding:8px 16px 16px!important;font-size:.88rem;color:var(--pk-muted)!important}.link{color:var(--pk-accent)!important}.link:focus-visible{outline:2px solid var(--pk-accent)!important;outline-offset:2px}`,
      'message-header-options':`.options{display:flex;align-items:center;gap:4px;color:var(--pk-muted)}.options .icon-link{border-radius:var(--pk-control-radius);padding:3px}.options .icon-link:hover{background-color:var(--pk-hover);color:var(--pk-text)}.options .icon-link:focus-visible{outline:2px solid var(--pk-accent)!important}svg-icon::part(svg){width:16px;height:16px}`,
      'message-footer':`.footerActions{color:var(--pk-muted)}.messageFooter:not(.hide){padding-inline:12px}`,
      'action-button':`button.header,button.footerActions{border-radius:var(--pk-control-radius)!important;color:var(--pk-muted)!important;min-width:26px;min-height:26px}button:not(:disabled):is(.header,.footerActions):hover{background-color:var(--pk-hover)!important;color:var(--pk-text)!important}button:focus-visible{outline:2px solid var(--pk-accent)!important;outline-offset:-2px}svg-icon::part(svg){width:16px;height:16px;vertical-align:middle}`,
      'compose-widget':`:host{display:block;background-color:var(--pk-control);border-radius:var(--pk-panel-radius);padding:12px;color:var(--pk-text)}.from>span{color:var(--pk-text)!important}.buttons{gap:8px;justify-content:flex-end!important}.buttons>button{border:1px solid var(--pk-border)!important;background-color:var(--pk-paper)!important;color:var(--pk-text)!important;border-radius:var(--pk-control-radius)!important;min-height:32px}.buttons>button.send:not(:disabled){background-color:var(--pk-select)!important;color:var(--pk-text)!important}.buttons>button:focus-visible{outline:2px solid var(--pk-accent)!important;outline-offset:-2px}svg-icon::part(svg){width:16px;height:16px;vertical-align:middle}`,
      'text-box':`.headerField{gap:4px}.headerField label{background-color:transparent!important;border-color:transparent!important;color:var(--pk-muted)!important}.headerEntry{border-color:var(--pk-border)!important;border-radius:var(--pk-control-radius)!important;background-color:var(--pk-paper)!important;color:var(--pk-text)!important}.headerEntry>input{background-color:transparent!important;color:var(--pk-text)!important}.headerEntry:focus-within{outline:2px solid var(--pk-accent)!important;outline-offset:-2px}`,
      'text-area':`.textAreaWrapper>textarea{background-color:var(--pk-paper)!important;color:var(--pk-text)!important;border-color:var(--pk-border)!important;border-radius:var(--pk-control-radius)!important;padding:10px!important;font:inherit!important}.textAreaWrapper>textarea:focus-visible{outline:2px solid var(--pk-accent)!important;outline-offset:-2px}`
    };
    const rootHosts='conversation-header,conversation-footer,message-header-options,message-footer,compose-widget,action-button';
    const nestedHosts={'conversation-header':'linkified-subject,conv-actions-buttons','message-header-options':'action-button','message-footer':'action-button','compose-widget':'text-box,text-area'};
    const decorate=(host,state)=>{const key=host.localName,root=host.shadowRoot,css=shadowStyles[key];if(!root||!css)return; if(state.styles.has(root)&&!state.styles.get(root).isConnected){state.styles.delete(root);}if(!state.styles.has(root)){const style=host.ownerDocument.createElementNS('http://www.w3.org/1999/xhtml','style');style.setAttribute('data-pkstudio-shadow','');style.textContent='@media screen and (not (forced-colors: active)){'+css+'}';root.appendChild(style);state.styles.set(root,style);state.observer?.observe(root,{childList:true,subtree:true});}const nested=nestedHosts[key];if(nested)for(const child of root.querySelectorAll(nested))decorate(child,state);};
    const releaseConversation=doc=>{const state=convDocs.get(doc);if(!state)return;state.observer?.disconnect();doc.defaultView?.removeEventListener('pagehide',state.hide);for(const style of state.styles.values())style.remove();convDocs.delete(doc);};
    const attachConversation=doc=>{if(!observingConversations||!isConversation(doc)||convDocs.has(doc)||!doc.defaultView||!doc.documentElement)return;const state={styles:new Map(),observer:null,hide:()=>releaseConversation(doc),queued:false};convDocs.set(doc,state);const refresh=()=>{state.queued=false;if(!convDocs.has(doc))return;for(const [root,style] of state.styles)if(!root.host.isConnected){style.remove();state.styles.delete(root);}for(const host of doc.querySelectorAll(rootHosts))decorate(host,state);};try{const Observer=doc.defaultView.MutationObserver;if(Observer){state.observer=new Observer(records=>{if(records?.length&&records.every(r=>r.type==='childList'&&[...r.addedNodes,...r.removedNodes].length&&[...r.addedNodes,...r.removedNodes].every(n=>n.nodeType===1&&n.hasAttribute('data-pkstudio-shadow'))))return;if(!state.queued){state.queued=true;Promise.resolve().then(()=>{try{refresh()}catch(e){Cu.reportError(e)}});}});state.observer.observe(doc.documentElement,{childList:true,subtree:true});}doc.defaultView.addEventListener('pagehide',state.hide,{once:true});refresh();}catch(e){releaseConversation(doc);Cu.reportError(e);}};
    const conversationObserver={observe(doc){if(isConversation(doc)){attachConversation(doc);doc.defaultView?.addEventListener('DOMContentLoaded',()=>attachConversation(doc),{once:true});}}};
    const stopConversations=()=>{if(observingConversations){observingConversations=false;try{Services.obs.removeObserver(conversationObserver,'document-element-inserted');}catch(_){} }for(const doc of [...convDocs.keys()])releaseConversation(doc);};
    const startConversations=()=>{if(!observingConversations){observingConversations=true;try{Services.obs.addObserver(conversationObserver,'document-element-inserted');}catch(_){} }const seen=new Set();const visit=(doc,depth=0)=>{if(!doc||seen.has(doc)||depth>4)return;seen.add(doc);if(isConversation(doc)){attachConversation(doc);return;}if(!['about:3pane','about:message','chrome://messenger/content/about3Pane.xhtml','chrome://messenger/content/aboutMessage.xhtml','chrome://messenger/content/messenger.xhtml'].includes(doc.documentURI))return;for(const el of doc.querySelectorAll('browser,iframe'))try{visit(el.contentDocument,depth+1)}catch(_){} };for(const w of Services.wm.getEnumerator('mail:3pane'))try{visit(w.document)}catch(_){} };
    this.stopConversations=stopConversations;
    // Update only rendered cards affected by native DOM changes, never the mailbox.
    const docs=new Map(); let observingAvatars=false, accountAvatars=false;
    const cardSelector=':is(.card-container,.thread-card-container)';
    const isMailPane=doc=>!!doc&&['about:3pane','chrome://messenger/content/about3Pane.xhtml'].includes(doc.documentURI);
    const clearCard=card=>{card.removeAttribute('data-pk-initial');card.style?.removeProperty('--pk-avatar-account');};
    const clearDoc=doc=>{for(const card of doc.querySelectorAll('[data-pk-initial]'))clearCard(card);};
    const releaseAvatarDoc=doc=>{const state=docs.get(doc);if(!state)return;docs.delete(doc);state.observer?.disconnect();state.media?.removeEventListener('change',state.refresh);doc.defaultView?.removeEventListener('pagehide',state.hide);doc.defaultView?.removeEventListener('DOMContentLoaded',state.bind);state.tree?.removeEventListener?.('select',state.selected);doc.defaultView?.cancelAnimationFrame?.(state.frame);doc.defaultView?.removeEventListener('folderURIChanged',state.refresh);doc.removeEventListener?.('visibilitychange',state.visible);clearDoc(doc);};
    const initials=raw=>{const name=raw.replace(/\s*<[^>]+>\s*$/u,'').trim()||raw;const label=name.includes('@')?name.split('@')[0]:name;const parts=label.match(/[\p{L}\p{N}]+/gu)||[];return parts.length?Array.from([parts[0],...(parts.length>1?[parts.at(-1)]:[])].map(x=>Array.from(x)[0]).join('').toLocaleUpperCase()).slice(0,2).join(''):'';};
    const attachAvatars=doc=>{
      if(!observingAvatars||!isMailPane(doc)||docs.has(doc)||!doc.defaultView)return;
      const win=doc.defaultView, media=win.matchMedia('(forced-colors: active)');
      const state={tree:null,observer:null,media,cache:new WeakMap()};docs.set(doc,state);
      const update=cards=>{
        if(media.matches)return;
        const changes=[];
        // Batch style reads before writes; neutral avatars require no computed-style reads.
        for(const card of cards){
          if(!card.isConnected||!state.tree?.contains(card))continue;
          const sender=card.querySelector('.thread-card-row .sender'),marker=card.querySelector('.account-indicator');
          const raw=card.closest('tr[data-properties~=dummy]')?'':sender?.textContent?.trim()||'';
          let colour='';
          if(accountAvatars&&marker&&raw){
            // Native account indicators may hold an inline colour. Use it without a style flush when possible.
            const inline=marker.style?.backgroundColor;
            if(inline&&!inline.includes('var(')&&inline!=='transparent'&&!/^rgba\([^)]*,\s*0\s*\)$/.test(inline))colour=inline;
            const css=colour?null:win.getComputedStyle(marker);
            const candidate=css?.backgroundColor;
            if(candidate&&candidate!=='transparent'&&!/^rgba\([^)]*,\s*0\s*\)$/.test(candidate))colour=candidate;
            else if(css)for(const key of ['--account-color','--account-indicator-color']){const value=css.getPropertyValue(key).trim();if(value&&win.CSS?.supports('color',value)&&!['transparent','inherit','initial','unset','currentcolor'].includes(value.toLowerCase())){colour=value;break;}}
          }
          const old=state.cache.get(card);const value=old?.raw===raw?old.value:initials(raw);
          if(!value){if(card.hasAttribute('data-pk-initial'))changes.push([card,'','',raw]);continue;}
          if(card.getAttribute('data-pk-initial')!==value|| (card.style.getPropertyValue('--pk-avatar-account')||'')!==colour)changes.push([card,value,colour,raw]);
          else state.cache.set(card,{raw,value,style:card.getAttribute('style')});
        }
        for(const [card,value,colour,raw] of changes){if(!value){clearCard(card);state.cache.delete(card);continue;}if(card.getAttribute('data-pk-initial')!==value)card.setAttribute('data-pk-initial',value);if(card.style.getPropertyValue('--pk-avatar-account')!==colour){if(colour)card.style.setProperty('--pk-avatar-account',colour);else card.style.removeProperty('--pk-avatar-account');}state.cache.set(card,{raw,value,style:card.getAttribute('style')});}
      };
      state.refresh=()=>{if(media.matches){clearDoc(doc);state.cache=new WeakMap();return;}if(state.tree)update(state.tree.querySelectorAll(cardSelector));};
      state.hide=event=>{if(!event||event.target===doc||event.target===win)releaseAvatarDoc(doc);};
      // Selection can recycle cards or clear attributes after the initial mutation batch.
      // One coalesced frame reconciles the visible list, never a repeating timer.
      state.selected=()=>{if(state.frame!=null)return;const run=()=>{state.frame=null;if(docs.get(doc)===state)state.refresh();};if(win.requestAnimationFrame)state.frame=win.requestAnimationFrame(run);else run();};
      state.visible=()=>{if(!doc.hidden)state.refresh();};
      state.bind=()=>{
        if(!docs.has(doc)||state.tree)return;
        const tree=doc.getElementById('threadTree');if(!tree)return;state.tree=tree;
        state.observer=new win.MutationObserver(records=>{
          if(media.matches)return;const affected=new Set();
          const collect=node=>{const el=node.nodeType===1?node:node.parentElement;if(!el)return;const card=el.closest(cardSelector);if(card)affected.add(card);else if(el!==tree){for(const child of el.querySelectorAll(cardSelector))affected.add(child);}};
          for(const m of records){
            const target=m.target.nodeType===1?m.target:m.target.parentElement;
            // Ignore our own inline custom property; native marker/row style changes still count.
            if(m.type==='attributes'&&m.attributeName==='data-pk-initial'&&target?.matches(cardSelector)&&state.cache.get(target)?.value===target.getAttribute('data-pk-initial'))continue;
            if(m.type==='attributes'&&m.attributeName==='style'&&target?.matches(cardSelector)&&state.cache.get(target)?.style===target.getAttribute('style'))continue;
            // A changed star, date or other unrelated descendant cannot alter an initial.
            if(m.type==='attributes'&&target?.closest(cardSelector)&&!target.matches(cardSelector)&&!target.matches('.sender,.account-indicator'))continue;
            if(m.type==='attributes'&&target===tree) {state.refresh();continue;}
            if(m.type==='childList') {if(target?.closest(cardSelector))collect(target);for(const node of m.addedNodes)collect(node);}
            else collect(m.target);
          }
          if(affected.size)update(affected);
        });
        state.observer.observe(tree,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['style','class','data-properties','data-account-key','data-account','index','rows','hidden','data-pk-initial','aria-selected']});
        tree.addEventListener?.('select',state.selected);
        state.refresh();
      };
      media.addEventListener('change',state.refresh);win.addEventListener('pagehide',state.hide);win.addEventListener('folderURIChanged',state.refresh);doc.addEventListener?.('visibilitychange',state.visible);
      if(doc.readyState==='loading')win.addEventListener('DOMContentLoaded',state.bind,{once:true});else state.bind();
    };
    const avatarObserver={observe(doc){if(isMailPane(doc))attachAvatars(doc);}};
    const stop=()=>{if(observingAvatars){observingAvatars=false;try{Services.obs.removeObserver(avatarObserver,'document-element-inserted');}catch(_){}}for(const doc of [...docs.keys()])releaseAvatarDoc(doc);};
    this.stopAvatars=stop;
    const start=coloured=>{
      const changed=accountAvatars!==coloured, existing=changed?[...docs.values()]:[];accountAvatars=coloured;
      if(!observingAvatars){observingAvatars=true;Services.obs.addObserver(avatarObserver,'document-element-inserted');}
      const visit=(tab,tabmail)=>{try{attachAvatars(tab?.chromeBrowser?.contentDocument);attachAvatars(tab?.browser?.contentDocument);attachAvatars(tabmail?.currentAbout3Pane?.document);}catch(_){}};
      for(const win of Services.wm.getEnumerator('mail:3pane')){try{const tabmail=win.document.getElementById('tabmail');visit(tabmail?.currentTabInfo,tabmail);for(const tab of tabmail?.tabInfo||[])visit(tab,tabmail);}catch(_){}}
      if(changed)for(const state of existing)state.refresh();
    };
    const wrap=fn=>{try{return JSON.stringify(fn());}catch(e){Cu.reportError('Thunderbird UX Native: '+String(e));return JSON.stringify({error:String(e)});}};
    const coverage=()=>{const out={window:0,inbox:0,reader:0,filterButtons:0,cards:0,compose:0,composeRecipients:0,composeSubject:0,composeAttachments:0,composeFormatting:0,attachments:0,conversationReaders:0,conversationCards:0,inlineReplyControls:0,calendar:0,todayPane:0,tasks:0,contacts:0,tabs:0};const visited=new Set();const visit=(doc,depth=0)=>{if(!doc||visited.has(doc)||depth>4)return;visited.add(doc);const u=doc.documentURI;if(/^chrome:\/\/conversations\/content\/experiment-api\/stub\.html(?:\?|$)/.test(u)){out.conversationReaders++;out.conversationCards+=doc.querySelectorAll('#messageList > .message').length;out.inlineReplyControls+=doc.querySelectorAll('#messageList .replyBox, #messageList compose-widget').length;return;}if(!['about:3pane','about:message','chrome://messenger/content/about3Pane.xhtml','chrome://messenger/content/aboutMessage.xhtml','chrome://messenger/content/messenger.xhtml','chrome://messenger/content/messengercompose/messengercompose.xhtml','about:addressbook','chrome://messenger/content/addressbook/aboutAddressBook.xhtml'].includes(u))return;out.calendar+=Number(!!doc.querySelector('#calendar-view-box'));out.todayPane+=Number(!!doc.querySelector('#today-pane-panel'));out.tasks+=Number(!!doc.querySelector('#calendar-task-box'));out.contacts+=Number(!!doc.querySelector('#cardsPane'));out.tabs+=doc.querySelectorAll('#tabmail-tabs .tabmail-tab').length;out.window+=Number(!!doc.querySelector('#spacesToolbar'));out.inbox+=Number(!!doc.querySelector('#threadTree'));out.reader+=Number(!!doc.querySelector('#msgHeaderView'));out.compose+=Number(!!doc.querySelector('#composeToolbar2'));if(u==='chrome://messenger/content/messengercompose/messengercompose.xhtml'){out.composeRecipients+=Number(!!doc.querySelector('#headers-box mail-address-pill, #headers-box .address-pill, #recipientsContainer'));out.composeSubject+=Number(!!doc.querySelector('#msgSubject'));out.composeAttachments+=Number(!!doc.querySelector('#attachmentBucket'));out.composeFormatting+=Number(!!doc.querySelector('#FormatToolbar'));}out.attachments+=Number(!!doc.querySelector('#attachmentView'));out.filterButtons+=doc.querySelectorAll('[id^=qfb-]:is(button,toolbarbutton)').length;out.cards+=doc.querySelectorAll('#threadTree :is(.card-container,.thread-card-container)').length;for(const el of doc.querySelectorAll('browser,iframe'))try{visit(el.contentDocument,depth+1)}catch(_){} };try{for(const w of Services.wm.getEnumerator(null))try{visit(w.document)}catch(_){}}catch(_){}return out;};
    const status=()=>({coverage:(()=>{try{return coverage()}catch(_){return null}})(),registered:paths.filter(p=>service().sheetRegistered(uri(p),type)),active:service().sheetRegistered(uri('native.css'),type), conversationShadowDocuments:convDocs.size,conversationShadowRoots:[...convDocs.values()].reduce((n,d)=>n+d.styles.size,0),avatarDocuments:docs.size, avatarRows:[...docs.keys()].reduce((n,d)=>n+d.querySelectorAll('[data-pk-initial]').length,0)});
    // Fixed allowlist of native appearance preferences. Never accept arbitrary pref names.
    const nativePrefs={listView:['mail.threadpane.listview',[0,1]],cardRows:['mail.threadpane.cardsview.rowcount',[2,3]],density:['mail.uidensity',[0,1,2]],autoHideTabs:['mail.tabs.autoHide',[true,false]],group:['mailnews.default_view_flags',[0,1,64]],sort:['mailnews.default_sort_type',[18,19,20,23,24,25,26,27,28,30,31,32,33,35,36]],order:['mailnews.default_sort_order',[1,2]]};
    const readNative=()=>Object.fromEntries(Object.entries(nativePrefs).map(([k,[p,values]])=>[k,typeof values[0]==='boolean'?Services.prefs.getBoolPref(p,false):Services.prefs.getIntPref(p,values[0])]));
    const validateNative=(values,keys)=>{if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Invalid workspace settings');for(const [k,v] of Object.entries(values))if(!keys.includes(k)||!nativePrefs[k][1].includes(v))throw Error('Invalid workspace setting: '+k);};
    const writeNative=values=>{const before=readNative();const changed=[];try{for(const [k,v] of Object.entries(values)){const [p]=nativePrefs[k];if(Services.prefs.prefIsLocked(p))throw Error('A setting is locked by Thunderbird');changed.push(k);if(typeof v==='boolean')Services.prefs.setBoolPref(p,v);else Services.prefs.setIntPref(p,v);}const after=readNative();if(Object.keys(values).some(k=>after[k]!==values[k]))throw Error('Thunderbird did not save every setting');return after;}catch(e){for(const k of changed.reverse())try{const [p]=nativePrefs[k],v=before[k];if(typeof v==='boolean')Services.prefs.setBoolPref(p,v);else Services.prefs.setIntPref(p,v);}catch(_){}throw e;}};
    const workspacePreferences=async request=>{try{const q=JSON.parse(request);if(q.action==='read')return JSON.stringify({values:readNative()});if(q.action==='global'){validateNative(q.values,['listView','cardRows','density','autoHideTabs']);return JSON.stringify({values:writeNative(q.values)});}if(q.action==='defaults'){validateNative(q.values,['group','sort','order']);return JSON.stringify({values:writeNative(q.values)});}if(q.action==='allFolders'){
      validateNative(q.values,['group','sort','order']);if(!['group','sort','order'].every(k=>k in q.values))throw Error('Choose sorting and grouping first');
      const {MailServices}=ChromeUtils.importESModule('resource:///modules/MailServices.sys.mjs');
      const {MailUtils}=ChromeUtils.importESModule('resource:///modules/MailUtils.sys.mjs');
      if(typeof MailUtils.takeActionOnFolderAndDescendents!=='function')throw Error('Use Thunderbird Settings → Appearance → All existing folders.');
      let updated=0,failed=0;const seen=new Set();
      // Thunderbird's own traversal; only folder display metadata, never message headers/bodies.
      for(const server of MailServices.accounts.allServers){try{await MailUtils.takeActionOnFolderAndDescendents(server.rootFolder,folder=>{if(folder.isServer||seen.has(folder.URI))return;seen.add(folder.URI);try{const info=folder.msgDatabase.dBFolderInfo;info.viewFlags=q.values.group;info.sortType=q.values.sort;info.sortOrder=q.values.order;if(info.viewFlags!==q.values.group||info.sortType!==q.values.sort||info.sortOrder!==q.values.order)throw Error('Folder preferences not saved');updated++;}catch(_){failed++;}finally{try{folder.msgDatabase=null;}catch(_){}}});}catch(_){failed++;}}
      if(updated)Services.obs.notifyObservers(null,'global-view-flags-changed');
      return JSON.stringify({values:readNative(),updated,failed});
    }throw Error('Unknown workspace action');}catch(e){return JSON.stringify({error:String(e.message||e)});}};
    return {nativeStyle:{
      workspacePreferences,

      setEnabled:async enabled=>wrap(()=>{if(!enabled){stop();stopConversations();this.clearSheets();}else set('native.css',true);return status();}),
      status:async()=>wrap(status),
      setAppearance:async(palette,accent,avatars,features,radius)=>wrap(()=>{
        if(!['system',...palettes].includes(palette)||!accents.includes(accent)||typeof avatars!=='boolean')throw Error('Invalid appearance');
        if(!service().sheetRegistered(uri('native.css'),type))throw Error('Native styling is disabled');
        const desired=new Set();if(palette!=='system')desired.add(`presets/${palette}.css`);
        desired.add(`presets/accent-${accent}${palette==='system'?'':palette==='porcelain'?'-light':'-dark'}.css`);
        for(const feature of features)if(extras.includes(feature))desired.add(`presets/${feature}.css`);
        if(Number.isInteger(radius)&&radius>=0&&radius<=16&&radius%2===0)desired.add(`presets/radius-${features.includes('square')?0:radius}.css`);
        if(features.includes('conversations-adapter')){
          desired.add('conversations/base.css');
          if(palette!=='system')desired.add(`conversations/${palette}.css`);
          desired.add(`conversations/accent-${accent}${palette==='system'?'':palette==='porcelain'?'-light':'-dark'}.css`);
          desired.add(`conversations/radius-${features.includes('square')?0:(Number.isInteger(radius)&&radius>=0&&radius<=16&&radius%2===0?radius:10)}.css`);
          for(const f of ['borders','reduced-motion'])if(features.includes(f))desired.add(`conversations/${f}.css`);
        }
        const key=[...desired].join('|');if(this.appearanceKey!==key||paths.some(path=>service().sheetRegistered(uri(path),type)!==desired.has(path))){for(const path of paths)set(path,false);for(const path of desired)set(path,true);this.appearanceKey=key;}
        if(features.includes('conversations-adapter'))startConversations();else stopConversations();
        if(avatars)start(features.includes('avatar-account'));else stop();return status();
      })
    }};
  }
  onShutdown(isAppShutdown){try{this.stopAvatars?.();this.stopConversations?.();this.clearSheets?.();}catch(e){Cu.reportError(e);}finally{if(!isAppShutdown)Services.obs.notifyObservers(null,'startupcache-invalidate',null);}}
};
