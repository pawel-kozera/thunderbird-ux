"""Settings UI smoke test in Chromium with a mocked Thunderbird runtime.
Optional development test: pip install playwright; set CHROMIUM if needed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
mock='''let s={enabled:true,palette:'graphite',accent:'blue',radius:10,avatars:false,features:['scrollbars']}; window.browser={runtime:{sendMessage:async m=>{if(m.type==='apply')s=structuredClone(m.settings);if(m.type==='reset')s={enabled:true,palette:'system',accent:'blue',radius:10,avatars:false,features:['scrollbars']};if(m.type==='list')return {tabs:[{id:1,windowId:1,layout:'vertical',folder:true,reader:true,group:'ungrouped',undo:false}]};if(m.type==='layout')return {message:'Previous settings restored.'};return {settings:structuredClone(s),active:s.enabled,legacy:[],conversations:{installed:false,enabled:false},registered:s.features.map(x=>'presets/'+x+'.css'),version:'1.5.2',application:'162.0',coverage:{}};}}};'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1100,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.add_init_script(mock)
    html=(root/'extension/options.html').read_text().replace('<link rel="stylesheet" href="options.css">','<style>'+(root/'extension/options.css').read_text()+'</style>').replace('<script src="options.js"></script>','<script>'+mock+'</script><script>'+(root/'extension/options.js').read_text()+'</script>');page.set_content(html);page.wait_for_function("document.querySelector('#status').textContent==='Appearance enabled.'")
    page.locator('#palette').select_option('midnight');page.locator('[data-feature=square]').check();assert page.locator('#radius').is_disabled()
    page.get_by_role('button',name='Advanced',exact=True).click();assert not page.locator('#diagnostics').is_visible();page.locator('#troubleshooting summary').click();page.locator('#refresh').click();page.wait_for_function("document.querySelector('#status').textContent.includes('Unsaved changes')")
    page.get_by_role('button',name='Appearance',exact=True).click();assert page.locator('#palette').input_value()=='midnight';assert page.locator('[data-feature=square]').is_checked();page.locator('#apply').click();page.wait_for_function("document.querySelector('#status').textContent==='Appearance settings saved.'")
    page.locator('[data-feature=square]').uncheck();assert page.locator('#radius').is_enabled();page.get_by_role('button',name='Mail experience',exact=True).click();page.locator('[data-feature=marker-dots]').check();page.locator('[data-feature=no-markers]').check();assert not page.locator('[data-feature=marker-dots]').is_checked()
    page.get_by_role('button',name='Workspace',exact=True).click();page.wait_for_function("document.querySelector('#tab').options.length===1");assert page.locator('[data-kind=modern]').is_enabled();assert page.locator('[data-kind=undo]').is_disabled()
    page.get_by_role('button',name='Appearance',exact=True).click();page.set_viewport_size({'width':390,'height':800});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors
    b.close();print('PASS: settings UI, draft preservation, radius dependency, apply, marker exclusivity, workspace, mobile width (mocked Thunderbird runtime)')
