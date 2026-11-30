/* Local article/gallery checks for the heatmap concept and corrected year instructions. */
const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH||'playwright');
const assert=require('node:assert/strict'),routes=require('../content/i18n/routes.json');
const base=new URL(process.env.HEATMAP_QA_BASE||'http://127.0.0.1:8793/');
assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 try{
  for(const lang of ['nl','en','de','fr']){
   const context=await browser.newContext({colorScheme:'dark',reducedMotion:'reduce'});
   await context.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   for(const width of [390,834,1440]){
    await page.setViewportSize({width,height:1000});
    await page.goto(new URL(lang==='nl'?'/':routes['/'][lang],base).href,{waitUntil:'networkidle'});
    const entry=page.locator('.home-updates .resource-list>li').first();
    assert(await entry.locator('.news-brands img').isVisible());
    const box=await entry.evaluate(el=>({total:el.getBoundingClientRect().width,copy:el.querySelector('.news-entry-content h3').getBoundingClientRect().width}));
    assert(box.copy>box.total*.55,'News text uses the existing readable layout');
    for(const [canonical,module] of [['/nieuws/webapp-omzetheatmap-weekdag-tijdvak/','omzetheatmap'],['/nieuws/webapp-jaarverwachting-omzet-resultaat/','jaarverwachting']]){
     await page.goto(new URL(lang==='nl'?canonical:routes[canonical][lang],base).href,{waitUntil:'networkidle'});
     assert.equal(await page.locator('html').getAttribute('lang'),lang);
     assert(await page.locator('.news-identity .news-brands img').isVisible());
     const galleries=page.locator('[data-module-gallery="'+module+'"]');
     assert.equal(await galleries.count(),2);
     const device=width<=760?'mobile':width<=1100?'tablet':'desktop';
     for(const gallery of await galleries.all()){
      const images=gallery.locator('[data-screen-device="'+device+'"] img');
      assert.equal(await images.count(),2);
      await images.evaluateAll(async nodes=>{for(const image of nodes){image.loading='eager';await image.decode();}});
      if(lang!=='nl')for(const image of await images.all())assert((await image.getAttribute('src')).includes('/localized/'+lang+'/'));
     }
     await galleries.first().locator('.screen-slide:visible').first().click();
     assert(await page.locator('dialog[open]').isVisible());
     await page.keyboard.press('Escape');
     if(module==='jaarverwachting'){
      const text=await page.locator('.news-article').innerText();
      assert(text.includes({nl:'exploitatie van dat jaar',en:'operating breakdown for that year',de:'Ergebnisübersicht für dieses Jahr',fr:'détail du résultat de cette année'}[lang]));
      const time=page.locator('.news-byline time').first();
      assert((await time.getAttribute('datetime')).startsWith('2026-11-16'));
     }
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS heatmap news and existing article correction '+lang+' '+width);
   }
   await context.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
