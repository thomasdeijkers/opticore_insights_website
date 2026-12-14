const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright'),session=require('./demo_browser_session.cjs'),routes=require('../content/i18n/routes.json');
const base=new URL(process.env.DEMO_CAPTURE_BASE||'http://127.0.0.1:8794/');assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});const report=[];try{
for(const lang of ['nl','en','de','fr'])for(const width of [390,834,1440]){
 const context=await browser.newContext({viewport:{width,height:1000}});const requests=[];
 await context.route('**/*',r=>{if(r.request().method()!=='GET')requests.push(r.request().method()+' '+r.request().url());return new URL(r.request().url()).origin===base.origin?r.continue():r.abort();});await session(context,base);
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const route=lang==='nl'?'/demo/modulaire-webapp/':routes['/demo/modulaire-webapp/'][lang];
 await page.goto(new URL(route+'?page=inkoop&tab=overview',base).href,{waitUntil:'networkidle'});await page.locator('.pp-root').waitFor();
 assert.equal(await page.locator('.pp-root summary').first().evaluate(e=>getComputedStyle(e).display),'grid');
 const initial=await page.evaluate(()=>DemoPurchasePlanning.inspect());assert(initial.rows.length>1);assert.equal(initial.purchases,1);
 assert.equal(await page.locator('[data-pp-supplier]').count(),new Set(initial.rows.map(r=>r.supplier)).size);
 const first=page.locator('[data-pp-supplier]').first(),supplier=await first.getAttribute('data-pp-supplier');
 assert.equal(await first.getAttribute('open'),null);await first.locator('[data-pp-action=add]').click();assert.equal(await page.locator('[data-pp-supplier]').first().getAttribute('open'),null,'header action must not toggle disclosure');
 const draft=await page.evaluate(()=>DemoPurchasePlanning.inspect());assert(draft.rows.length>0);assert.equal(draft.purchases,initial.purchases);assert.deepEqual(draft.stock,initial.stock);
 // Repeated add replaces quantities; it never duplicates the draft or purchases.
 const saved=JSON.stringify(draft.draft);await page.locator('[data-pp-supplier]').first().locator('[data-pp-action=add]').click();assert.equal(await page.evaluate(()=>JSON.stringify(DemoPurchasePlanning.inspect().draft)),saved);
 await page.locator('.workspace-tabs [data-full-tab=purchase],.workspace-subtabs [data-full-tab=purchase]').first().click();await page.locator('.pp-root').waitFor();
 assert.equal(await page.locator('[data-pp-supplier]').count(),1);
 await page.locator('.pp-root summary').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('[data-pp-supplier]').getAttribute('open'),'');
 const input=page.locator('[data-pp-form] input').first();await input.fill('7');await input.locator('xpath=ancestor::form').locator('button').click();
 assert.equal(await page.locator('[data-pp-supplier]').getAttribute('open'),'','editing keeps supplier expanded');assert.equal(await page.locator('[data-pp-form] input').first().evaluate(e=>e===document.activeElement),true);
 let edited=await page.evaluate(()=>DemoPurchasePlanning.inspect());assert(Object.values(edited.draft).includes(7));assert.equal(edited.purchases,1);assert.deepEqual(edited.stock,initial.stock);
 const expectedExport=await page.evaluate(()=>DemoPurchasePlanning.exportRows());
 const downloadPromise=page.waitForEvent('download');await page.locator('[data-w-action=export]').click();const download=await downloadPromise;const chunks=[];for await(const chunk of await download.createReadStream())chunks.push(chunk);const csv=Buffer.concat(chunks).toString('utf8');
 assert.equal(csv,await page.evaluate(rows=>MarketplaceDemo.csv(rows[0],rows.slice(1)),expectedExport));assert.equal(expectedExport[1][3],7);assert.equal(expectedExport.length,Object.keys(edited.draft).length+1);
 await page.locator('[data-pp-action=remove]').first().click();const beforeRemoval=Object.keys(edited.draft).length;edited=await page.evaluate(()=>DemoPurchasePlanning.inspect());assert.equal(Object.keys(edited.draft).length,beforeRemoval-1);assert.deepEqual(edited.stock,initial.stock);
 await page.locator('[data-pp-action=preview]').click();assert(await page.locator('.pp-dialog').isVisible());await page.keyboard.press('Escape');await page.locator('.pp-dialog').waitFor({state:'detached'});assert.equal(await page.locator('.pp-dialog').count(),0);
 await page.locator('[data-pp-action=order]').click();await page.keyboard.press('Escape');await page.locator('.pp-dialog').waitFor({state:'detached'});assert.equal(await page.evaluate(()=>DemoPurchasePlanning.inspect().purchases),1,'Escape cancels order');
 await page.locator('[data-pp-action=order]').click();await page.locator('[data-pp-confirm]').click();
 const ordered=await page.evaluate(()=>DemoPurchasePlanning.inspect());assert.equal(Object.keys(ordered.draft).length,0);assert.equal(ordered.purchases,1+Object.keys(edited.draft).length);assert.deepEqual(ordered.stock,initial.stock);assert(ordered.purchaseRows.slice(1).every(p=>p.status==='Bevestigd'));
 await page.locator('.workspace-tabs [data-full-tab=overview],.workspace-subtabs [data-full-tab=overview]').first().click();await page.locator('[data-pp-action=add]').first().click();await page.locator('.workspace-tabs [data-full-tab=purchase],.workspace-subtabs [data-full-tab=purchase]').first().click();
 await page.locator('[data-pp-action=clear]').click();await page.locator('[data-pp-confirm]').click();assert.equal(await page.locator('[data-pp-supplier]').count(),0);
 await page.locator('.workspace-tabs [data-full-tab=overview],.workspace-subtabs [data-full-tab=overview]').first().click();
 const filter=page.locator('.workspace-filter-form');await filter.locator('xpath=ancestor::details').locator(':scope>summary').click();await filter.locator('[name=query]').fill('Voorbeeldleverancier Noord');await filter.locator('button[type=submit]').click();assert.equal(await page.locator('[data-pp-supplier]').count(),1);assert.equal(await page.locator('[data-pp-supplier]').getAttribute('data-pp-supplier'),'Voorbeeldleverancier Noord');await page.locator('[data-w-action=reset-filters]').click();assert(await page.locator('[data-pp-supplier]').count()>1);
 await page.locator('[data-demo-theme]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 if(lang!=='nl')assert(!(await page.locator('.pp-root').innerText()).includes('De bestellijst is leeg'));
 if(width<=1100)await page.locator('[data-demo-menu]').click();await page.locator('[data-w-action=reset-demo]').click();if(width<=1100)await page.locator('[data-demo-menu]').click();await page.locator('[data-full-page=inkoop]').first().click();assert.equal(await page.evaluate(()=>Object.keys(DemoPurchasePlanning.inspect().draft).length),0);assert.equal(await page.evaluate(()=>DemoPurchasePlanning.inspect().purchases),1);
 report.push({lang,width,checks:'grouping, totals, separate draft, idempotent add, edited quantities, table-matching CSV, remove, filters, preview, Escape, confirm, clear, no stock change, reset, light mode, no external writes'});console.log('PASS purchase supplier workflow',lang,width);await context.close();
}
}finally{await browser.close();}if(process.env.PURCHASE_QA_OUTPUT)fs.writeFileSync(process.env.PURCHASE_QA_OUTPUT,JSON.stringify(report,null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
