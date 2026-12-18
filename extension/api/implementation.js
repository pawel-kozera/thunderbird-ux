var nativeStyle = class extends ExtensionCommon.ExtensionAPI {
  getAPI(context) {
    const service = () => Cc['@mozilla.org/content/style-sheet-service;1'].getService(Ci.nsIStyleSheetService);
    const type = Ci.nsIStyleSheetService.USER_SHEET;
    const uri = path => Services.io.newURI(context.extension.rootURI.resolve(path));
    const set = (path,enabled) => { const s=service(),u=uri(path);const active=s.sheetRegistered(u,type);if(enabled&&!active)s.loadAndRegisterSheet(u,type);if(!enabled&&active)s.unregisterSheet(u,type);return s.sheetRegistered(u,type); };
    const palettes=['graphite','midnight','porcelain','obsidian'];
    const accents=['blue','teal','violet','amber'];
    const extras=['icons','square','borders','separators','no-markers','reduced-motion','quiet-header','compose-send','compact-folders','scrollbars','marker-dots','compact-actions','quiet-count','wide-search','unread-dot','compose-studio','recipient-pills','attachment-studio'];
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
    const attachConversation=doc=>{if(!observingConversations||!isConversation(doc)||convDocs.has(doc)||!doc.defaultView||!doc.documentElement)return;const state={styles:new Map(),observer:null,hide:()=>releaseConversation(doc),queued:false};convDocs.set(doc,state);const refresh=()=>{state.queued=false;if(!convDocs.has(doc))return;for(const [root,style] of state.styles)if(!root.host.isConnected){style.remove();state.styles.delete(root);}for(const host of doc.querySelectorAll(rootHosts))decorate(host,state);};try{const Observer=doc.defaultView.MutationObserver;if(Observer){state.observer=new Observer(()=>{if(!state.queued){state.queued=true;Promise.resolve().then(()=>{try{refresh()}catch(e){Cu.reportError(e)}});}});state.observer.observe(doc.documentElement,{childList:true,subtree:true});}doc.defaultView.addEventListener('pagehide',state.hide,{once:true});refresh();}catch(e){releaseConversation(doc);Cu.reportError(e);}};
    const conversationObserver={observe(doc){if(isConversation(doc)){attachConversation(doc);doc.defaultView?.addEventListener('DOMContentLoaded',()=>attachConversation(doc),{once:true});}}};
    const stopConversations=()=>{if(observingConversations){observingConversations=false;try{Services.obs.removeObserver(conversationObserver,'document-element-inserted');}catch(_){} }for(const doc of [...convDocs.keys()])releaseConversation(doc);};
    const startConversations=()=>{if(!observingConversations){observingConversations=true;try{Services.obs.addObserver(conversationObserver,'document-element-inserted');}catch(_){} }const seen=new Set();const visit=(doc,depth=0)=>{if(!doc||seen.has(doc)||depth>4)return;seen.add(doc);if(isConversation(doc)){attachConversation(doc);return;}if(!['about:3pane','about:message','chrome://messenger/content/about3Pane.xhtml','chrome://messenger/content/aboutMessage.xhtml','chrome://messenger/content/messenger.xhtml'].includes(doc.documentURI))return;for(const el of doc.querySelectorAll('browser,iframe'))try{visit(el.contentDocument,depth+1)}catch(_){} };for(const w of Services.wm.getEnumerator('mail:3pane'))try{visit(w.document)}catch(_){} };
    this.stopConversations=stopConversations;
    const docs=new Set();
    const clearDoc=doc=>{try{for(const el of doc.querySelectorAll('[data-pk-initial]'))el.removeAttribute('data-pk-initial');}catch(e){}};
    const stop=()=>{if(this.timer){this.timer.cancel();this.timer=null;}for(const doc of docs)clearDoc(doc);docs.clear();};
    this.stopAvatars=stop;
    const scan=()=>{
      const seen=new Set();
      const inspect=doc=>{
        if(!doc||!['about:3pane','chrome://messenger/content/about3Pane.xhtml'].includes(doc.documentURI)||seen.has(doc))return;
        seen.add(doc);
        if(doc.defaultView?.matchMedia('(forced-colors: active)').matches){clearDoc(doc);return;}
        for(const card of doc.querySelectorAll('#threadTree :is(.card-container,.thread-card-container)')){
          const raw=card.querySelector('.sender')?.textContent?.trim()||'';
          const name=raw.replace(/\s*<[^>]+>\s*$/u,'').trim()||raw;
          const parts=name.split(/\s+/u).filter(Boolean);
          const initial=parts.length?Array.from(parts[0])[0].toLocaleUpperCase():'';
          if(initial && card.getAttribute('data-pk-initial')!==initial)card.setAttribute('data-pk-initial',initial);
          else if(!initial)card.removeAttribute('data-pk-initial');
        }
      };
      for(const win of Services.wm.getEnumerator('mail:3pane')){
        try{const tabmail=win.document.getElementById('tabmail');const tab=tabmail?.currentTabInfo;inspect(tab?.chromeBrowser?.contentDocument);inspect(tab?.browser?.contentDocument);inspect(tabmail?.currentAbout3Pane?.document);}
        catch(e){}
      }
      for(const doc of docs)if(!seen.has(doc))clearDoc(doc);docs.clear();for(const doc of seen)docs.add(doc);
    };
    const start=()=>{if(this.timer)return;scan();this.timer=Cc['@mozilla.org/timer;1'].createInstance(Ci.nsITimer);this.timer.initWithCallback(()=>{try{scan();}catch(e){Cu.reportError(e);}},900,Ci.nsITimer.TYPE_REPEATING_SLACK);};
    const wrap=fn=>{try{return JSON.stringify(fn());}catch(e){Cu.reportError('Thunderbird UX Native: '+String(e));return JSON.stringify({error:String(e)});}};
    const coverage=()=>{const out={window:0,inbox:0,reader:0,filterButtons:0,cards:0,compose:0,composeRecipients:0,composeSubject:0,composeAttachments:0,composeFormatting:0,attachments:0,conversationReaders:0,conversationCards:0,inlineReplyControls:0};const visited=new Set();const visit=(doc,depth=0)=>{if(!doc||visited.has(doc)||depth>4)return;visited.add(doc);const u=doc.documentURI;if(/^chrome:\/\/conversations\/content\/experiment-api\/stub\.html(?:\?|$)/.test(u)){out.conversationReaders++;out.conversationCards+=doc.querySelectorAll('#messageList > .message').length;out.inlineReplyControls+=doc.querySelectorAll('#messageList .replyBox, #messageList compose-widget').length;return;}if(!['about:3pane','about:message','chrome://messenger/content/about3Pane.xhtml','chrome://messenger/content/aboutMessage.xhtml','chrome://messenger/content/messenger.xhtml','chrome://messenger/content/messengercompose/messengercompose.xhtml'].includes(u))return;out.window+=Number(!!doc.querySelector('#spacesToolbar'));out.inbox+=Number(!!doc.querySelector('#threadTree'));out.reader+=Number(!!doc.querySelector('#msgHeaderView'));out.compose+=Number(!!doc.querySelector('#composeToolbar2'));if(u==='chrome://messenger/content/messengercompose/messengercompose.xhtml'){out.composeRecipients+=Number(!!doc.querySelector('#headers-box mail-address-pill, #headers-box .address-pill, #recipientsContainer'));out.composeSubject+=Number(!!doc.querySelector('#msgSubject'));out.composeAttachments+=Number(!!doc.querySelector('#attachmentBucket'));out.composeFormatting+=Number(!!doc.querySelector('#FormatToolbar'));}out.attachments+=Number(!!doc.querySelector('#attachmentView'));out.filterButtons+=doc.querySelectorAll('[id^=qfb-]:is(button,toolbarbutton)').length;out.cards+=doc.querySelectorAll('#threadTree :is(.card-container,.thread-card-container)').length;for(const el of doc.querySelectorAll('browser,iframe'))try{visit(el.contentDocument,depth+1)}catch(_){} };try{for(const w of Services.wm.getEnumerator(null))try{visit(w.document)}catch(_){}}catch(_){}return out;};
    const status=()=>({coverage:(()=>{try{return coverage()}catch(_){return null}})(),registered:paths.filter(p=>service().sheetRegistered(uri(p),type)),active:service().sheetRegistered(uri('native.css'),type), conversationShadowDocuments:convDocs.size,conversationShadowRoots:[...convDocs.values()].reduce((n,d)=>n+d.styles.size,0),avatarDocuments:docs.size, avatarRows:[...docs].reduce((n,d)=>n+d.querySelectorAll('[data-pk-initial]').length,0)});
    return {nativeStyle:{
      setEnabled:async enabled=>wrap(()=>{if(!enabled){stop();stopConversations();this.clearSheets();}else set('native.css',true);return status();}),
      status:async()=>wrap(status),
      setAppearance:async(palette,accent,avatars,features,radius)=>wrap(()=>{
        if(!['system',...palettes].includes(palette)||!accents.includes(accent)||typeof avatars!=='boolean')throw Error('Invalid appearance');
        if(!status().active)throw Error('Native styling is disabled');
        const desired=new Set();if(palette!=='system')desired.add(`presets/${palette}.css`);
        desired.add(`presets/accent-${accent}${palette==='system'?'':palette==='porcelain'?'-light':'-dark'}.css`);
        for(const feature of features)if(extras.includes(feature))desired.add(`presets/${feature}.css`);
        if(Number.isInteger(radius)&&radius>=0&&radius<=16&&radius%2===0)desired.add(`presets/radius-${radius}.css`);
        if(features.includes('conversations-adapter')){
          desired.add('conversations/base.css');
          if(palette!=='system')desired.add(`conversations/${palette}.css`);
          desired.add(`conversations/accent-${accent}${palette==='system'?'':palette==='porcelain'?'-light':'-dark'}.css`);
          desired.add(`conversations/radius-${features.includes('square')?0:(Number.isInteger(radius)&&radius>=0&&radius<=16&&radius%2===0?radius:10)}.css`);
          for(const f of ['borders','reduced-motion'])if(features.includes(f))desired.add(`conversations/${f}.css`);
        }
        for(const path of paths)set(path,false);for(const path of desired)set(path,true);
        if(features.includes('conversations-adapter'))startConversations();else stopConversations();
        if(avatars)start();else stop();return status();
      })
    }};
  }
  onShutdown(isAppShutdown){try{this.stopAvatars?.();this.stopConversations?.();this.clearSheets?.();}catch(e){Cu.reportError(e);}finally{if(!isAppShutdown)Services.obs.notifyObservers(null,'startupcache-invalidate',null);}}
};
