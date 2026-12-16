const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');const window={},document={addEventListener(){}};
vm.runInNewContext(fs.readFileSync('assets/js/demo-purchase-planning.js','utf8'),{window,document,Intl,Map,WeakMap});
const t=window.DemoPurchasePlanning.totals([{p:{sku:'DEMO-1001',cost:19.99},q:12},{p:{sku:'DEMO-1002',cost:10},q:3}]);
assert.equal(t.qty,15);assert.equal(t.value,269.88);assert.equal(t.kg,6.9);assert.equal(t.volume,.042);assert.equal(t.missingWeight,0);
const m=window.DemoPurchasePlanning.totals([{p:{sku:'DEMO-1001',cost:19.99},q:20},{p:{sku:'DEMO-1004',cost:10},q:5}]);assert.equal(m.kg,10);assert.equal(m.volume,.06);assert.equal(m.missingWeight,1);assert.equal(m.missingVolume,1);assert.equal(m.value,449.8);
const empty=window.DemoPurchasePlanning.totals([]);assert.equal(empty.qty,0);assert.equal(empty.value,0);console.log('PASS supplier quantity, currency, packaging totals and missing data guards.');

const fake={products:[],purchases:[]},items=[{sku:'DEMO-1001',cost:10,supplier:'Example',lead:21},{sku:'DEMO-1004',cost:10,supplier:'Example',lead:21}];
const html=window.DemoPurchasePlanning.view(fake,{need:()=>5},items,'overview',p=>p.sku);
for(const mode of ['air','truck','sea'])assert(html.includes('data-supplier-freight="'+mode+'" title='));
assert.equal((html.match(/>Gewicht ontbreekt<\/span>/g)||[]).length,3,'missing weight suppresses every apparently complete freight amount');
console.log('PASS missing packaging data suppresses all three freight prices.');
