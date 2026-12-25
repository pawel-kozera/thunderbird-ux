/* Native layout only. No access to message contents or account data. */
(function(root){
  const fields=['layout','folderPaneVisible','messagePaneVisible','folderModesEnabled','folderMode','sortType','sortOrder','viewType'];
  const presets={date:{sortType:'date',sortOrder:'descending',viewType:'groupedBySortType'},ungrouped:{viewType:'ungrouped'},threaded:{viewType:'groupedByThread'},wide:{layout:'wide',folderPaneVisible:true,messagePaneVisible:true},modern:{layout:'vertical',folderPaneVisible:true,messagePaneVisible:true},focus:{folderPaneVisible:false,messagePaneVisible:true},classic:{layout:'standard',folderPaneVisible:true,messagePaneVisible:true},unified:{folderModesEnabled:['unified','all'],folderMode:'unified'}};
  function snapshot(tab,keys){return Object.fromEntries(keys.filter(k=>fields.includes(k)&&tab[k]!==undefined).map(k=>[k,Array.isArray(tab[k])?[...tab[k]]:tab[k]]));}
  function create(api){
    let history=null,busy=false;
    async function perform(id,kind){
      if(busy) throw Error('Another change is in progress.');
      busy=true;
      try{
        const tab=await api.get(id);
        if(kind==='undo'){
          if(!history||history.id!==id) throw Error('No change to undo for this mail tab.');
          const now=snapshot(tab,Object.keys(history.after));
          if(JSON.stringify(now)!==JSON.stringify(history.after)) throw Error('Layout changed since the last action. Undo would overwrite your newer settings.');
          await api.update(id,history.before);history=null;return 'Previous settings restored.';
        }
        const change=presets[kind];if(!change) throw Error('Unknown preset.');
        const keys=Object.keys(change);const before=snapshot(tab,keys);
        if(keys.some(k=>!(k in before))) throw Error('This Thunderbird version does not expose all required settings.');
        await api.update(id,change);
        const after=snapshot(await api.get(id),keys);
        history={id,before,after};
        if(keys.some(k=>JSON.stringify(after[k])!==JSON.stringify(change[k])))throw Error('Thunderbird did not return the requested state. Undo is available for the actual change.');
        return 'Applied to native Thunderbird. '+(change.layout?'Layout is shared across mail tabs.':'');
      }finally{busy=false;}
    }
    async function applyWorkspace(ids,kind){
      if(!['modern','focus','classic','wide','list'].includes(kind))throw Error('Unknown workspace preset.');
      const change=kind==='list'?{layout:'vertical',folderPaneVisible:true,messagePaneVisible:false}:kind==='focus'?{layout:'vertical',folderPaneVisible:false,messagePaneVisible:true}:presets[kind];
      let updated=0,failed=0;
      for(const id of [...new Set(ids)]){try{const tab=await api.get(id);if(Object.keys(change).some(k=>tab[k]===undefined))throw Error('Unavailable');await api.update(id,change);const after=await api.get(id);if(Object.keys(change).some(k=>after[k]!==change[k]))throw Error('Not applied');updated++;}catch(_){failed++;}}
      history=null;return {updated,failed};
    }
    return {perform,applyWorkspace,canUndo:id=>history?.id===id};
  }
  root.TBUX={create};
})(typeof globalThis==='object'?globalThis:this);
