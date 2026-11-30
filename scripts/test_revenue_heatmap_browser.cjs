/* Revenue heatmap regression against the local fictional demo. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright');
const session=require('./demo_browser_session.cjs'),routes=require('../content/i18n/routes.json');
const base=new URL(process.env.HEATMAP_QA_BASE||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 try{
  for(const lang of ['nl','en','de','fr']){
   const context=await browser.newContext({colorScheme:'dark',reducedMotion:'reduce',deviceScaleFactor:1});
   await context.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
   await session(context,base);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const route=lang==='nl'?'/demo/modulaire-webapp/':routes['/demo/modulaire-webapp/'][lang];
   for(const width of [390,834,1440]){
    await page.setViewportSize({width,height:1000});
    await page.goto(new URL(route+'?page=dashboard',base).href,{waitUntil:'networkidle'});
    const heatmap=page.locator('.workspace-root .demo-dashboard-heatmap');
    assert.equal(await heatmap.getAttribute('open'),null);
    await heatmap.locator('summary').focus();await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    assert.notEqual(await heatmap.getAttribute('open'),null);
    assert.equal(await heatmap.locator('th[scope=col]').count(),12);
    assert.equal(await heatmap.locator('th[scope=row]').count(),7);
    assert.equal(await heatmap.locator('.dashboard-heatmap-value').count(),84);
    const caption=await heatmap.locator('.dashboard-heatmap-caption').innerText();
    assert(caption.startsWith({nl:'Gemiddelde omzet',en:'Average revenue',de:'Durchschnittlicher Umsatz',fr:'Chiffre d’affaires moyen'}[lang]),caption);
    const expected=await page.evaluate(()=>MarketplaceDemo.dashboardHeatmap(MarketplaceDemo.createState()).values.map(Math.round));
    const actual=await heatmap.locator('.dashboard-heatmap-value').allTextContents();
    const parsed=actual.map(value=>Number(value.replace(/[^0-9]/g,'')));
    assert.deepEqual(parsed,expected);
    const scroller=heatmap.locator('.dashboard-heatmap-scroll');
    const geometry=await scroller.evaluate(el=>({left:el.scrollLeft,width:el.clientWidth,total:el.scrollWidth}));
    if(width===390){
     assert(geometry.total>geometry.width);
     assert(geometry.left>0,'Narrow heatmap opens at daytime hours');
     const labels=await heatmap.locator('.dashboard-heatmap-days').boundingBox();
     await scroller.evaluate(el=>el.scrollLeft=0);
     await scroller.focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(150);
     assert(await scroller.evaluate(el=>el.scrollLeft>0),'Keyboard scroll works');
     assert.deepEqual(await heatmap.locator('.dashboard-heatmap-days').boundingBox(),labels,'Weekday labels remain fixed');
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
    await heatmap.locator('summary').focus();await page.keyboard.press('Enter');
    assert.equal(await heatmap.getAttribute('open'),null);
    await page.locator('[data-demo-theme]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await heatmap.locator('summary').focus();await page.keyboard.press('Enter');
    assert(await heatmap.locator('.dashboard-heatmap-value').first().isVisible());
    await page.locator('[data-demo-theme]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await heatmap.locator('summary').focus();await page.keyboard.press('Enter');
    console.log('PASS revenue heatmap '+lang+' '+width);
   }
   if(process.env.HEATMAP_REVIEW_OUTPUT){
    const output=process.env.HEATMAP_REVIEW_OUTPUT;fs.mkdirSync(output,{recursive:true});
    await page.setViewportSize({width:1100,height:760});
    await page.goto(new URL(route+'?page=dashboard',base).href,{waitUntil:'networkidle'});
    const heatmap=page.locator('.workspace-root .demo-dashboard-heatmap');
    await heatmap.scrollIntoViewIfNeeded();
    for(const scene of ['closed','open']){
     if(scene==='open'){await heatmap.locator('summary').focus();await page.keyboard.press('Enter');await page.waitForTimeout(150);}
     const file=path.join(output,'review-'+lang+'-'+scene+'.jpg');
     await page.screenshot({path:file,type:'jpeg',quality:12});
     assert(fs.statSync(file).size<=41000,'Private image bridge size limit');
    }
   }
   assert.deepEqual(errors,[]);await context.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
