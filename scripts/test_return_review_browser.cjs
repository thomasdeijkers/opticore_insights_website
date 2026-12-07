const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright');
const assert=require('node:assert/strict'),session=require('./demo_browser_session.cjs'),routes=require('../content/i18n/routes.json');
const base=new URL(process.env.RETURN_REVIEW_QA_BASE||'http://127.0.0.1:8797/');
assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});try{
 for(const lang of ['nl','en','de','fr'])for(const width of [390,834,1440]){
  const context=await browser.newContext({viewport:{width,height:1000},colorScheme:'dark',reducedMotion:'reduce'}),writes=[],errors=[];
  await context.route('**/*',r=>{if(r.request().method()!=='GET')writes.push(r.request().url());return new URL(r.request().url()).origin===base.origin?r.continue():r.abort();});
  await session(context,base);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const route=lang==='nl'?'/demo/modulaire-webapp/':routes['/demo/modulaire-webapp/'][lang];
  await page.goto(new URL(route+'?page=retouren&tab=requests',base).href,{waitUntil:'networkidle'});
  const root=page.locator('.demo-return-review'),row=root.locator('[data-review-id="DEMO-R-91"]');
  assert.equal(await root.locator('.return-intake-count').allTextContents().then(x=>x.join(',')),'2,1');
  await row.locator(':scope>summary').click();await row.locator('[value="contact"]').click();
  await page.waitForTimeout(100);assert((await row.locator('[role=alert]').innerText()).length>10);
  await row.locator('textarea[name=message]').fill({nl:'Welke aansluiting heb je geprobeerd?',en:'Which connection did you try?',de:'Welchen Anschluss haben Sie ausprobiert?',fr:'Quel branchement avez-vous essayé ?'}[lang]);
  await row.locator('[value="contact"]').click();await page.waitForTimeout(150);
  assert.equal(await root.locator('[data-demo-return-tab="waiting"]').getAttribute('aria-selected'),'true');
  assert.equal(await root.locator('.return-intake-count').allTextContents().then(x=>x.join(',')),'1,2');
  assert(await row.isVisible());assert.equal(await row.getAttribute('open'),'');
  await row.locator('[value="approved"]').click();await page.waitForTimeout(100);assert((await row.locator('[role=alert]').innerText()).length>10);
  await row.locator('[data-demo-return-cost="paid"]').click();await row.locator('[value="approved"]').click();await page.waitForTimeout(150);
  assert.equal(await root.locator('.return-intake-count').allTextContents().then(x=>x.join(',')),'1,1');
  const wait=root.locator('[data-demo-return-tab="waiting"]');await wait.focus();await page.keyboard.press('ArrowLeft');
  assert.equal(await root.locator('[data-demo-return-tab="review"]').getAttribute('aria-selected'),'true');
  await root.locator('.return-intake-handled>summary').click();await page.waitForTimeout(100);assert((await row.locator('[data-demo-internal-note]').textContent()).length>15);
  assert(!(await row.locator('.return-intake-section').filter({has:page.locator('[data-demo-internal-note]')}).innerText()).includes({en:'Which connection',nl:'Welke aansluiting',de:'Welchen Anschluss',fr:'Quel branchement'}[lang]));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
  await page.locator('[data-demo-theme]').click();await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
  console.log('PASS return review',lang,width);await context.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
