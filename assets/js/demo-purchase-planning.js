/* Native purchase-planning supplier summaries, adapted to fictional browser data.
   Source: opticore-intern@0be334571f7dd514dac0b46dd05e3ffae5915bdf.
   No transport, persistence, PDF service or supplier transaction. */
(() => {
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=x=>window.SiteI18n?.text(x)??x;
const fmt=(n,d=0)=>new Intl.NumberFormat(window.SiteI18n?.locale||'nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const eur=n=>new Intl.NumberFormat(window.SiteI18n?.locale||'nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:2}).format(n);
const stores=new WeakMap();let current;
// kg and m³ per packaged unit. Intentional missing data; all values are fictional.
const packages={'DEMO-1001':[.5,.003],'DEMO-1002':[.3,.002],'DEMO-1003':[1.2,.008],'DEMO-1004':[null,null],'DEMO-1005':[.8,.006],'DEMO-1006':[.4,.004],'DEMO-1007':[.6,.004],'DEMO-1008':[.3,.002],'DEMO-1009':[.2,.001],'DEMO-1010':[.25,.002],'DEMO-1011':[.7,.005],'DEMO-1012':[.15,.001]};
const rates={air:6.35,truck:3.46,sea:2.65};
function store(s){if(!stores.has(s))stores.set(s,{draft:{},message:'',opened:new Set()});return stores.get(s);}
function totals(rows){return rows.reduce((m,r)=>{const [w,v]=packages[r.p.sku]||[];m.qty+=r.q;m.value+=Math.round(r.p.cost*100)*r.q/100;if(r.q>0){if(w>0)m.kg+=w*r.q;else m.missingWeight++;if(v>0)m.volume+=v*r.q;else m.missingVolume++;}return m;},{qty:0,value:0,kg:0,volume:0,missingWeight:0,missingVolume:0});}
function rowsFor(s,D,items,tab){const draft=store(s).draft;return items.filter(p=>!p.excluded).map(p=>({p,q:tab==='purchase'?(draft[p.sku]||0):D.need(s,p)})).filter(r=>r.q>0);}
function grouped(rows){const groups=new Map();for(const r of rows){if(!groups.has(r.p.supplier))groups.set(r.p.supplier,[]);groups.get(r.p.supplier).push(r);}return [...groups].sort((a,b)=>a[0].localeCompare(b[0]));}
function action(label,kind,supplier){return `<button type="button" data-pp-action="${kind}" data-supplier="${esc(supplier)}">${esc(text(label))}</button>`;}
function quantity(sku,n){return `<form data-pp-form="quantity" data-sku="${esc(sku)}"><label><span class="sr-only">${esc(text('Aantal'))} ${esc(sku)}</span><input aria-label="${esc(text('Aantal'))} ${esc(sku)}" name="quantity" type="number" min="1" max="10000" step="1" value="${n}" required></label><button class="workspace-button" type="submit">${esc(text('Opslaan'))}</button></form>`;}
function view(s,D,items,tab,productLink){
 current={s,D,items,tab,productLink};const local=store(s),rows=rowsFor(s,D,items,tab),isDraft=tab==='purchase';
 const explanation='Fictieve verpakkingsgegevens. Vracht is een indicatie per kg, exclusief toeslagen, minimumtarieven en invoerkosten. Rekenpallet: 1,44 m³; geen laadplan of offerte.';
 return `<section class="pp-root"><p class="pp-notice">${esc(text('Alle acties werken alleen in deze demo. Er wordt niets naar een leverancier gestuurd en geen voorraad ontvangen.'))}</p><p data-pp-message role="status">${esc(text(local.message))}</p>`+(rows.length?grouped(rows).map(([name,list])=>{
 const m=totals(list),weight=m.missingWeight?(m.kg?fmt(m.kg,2)+' kg · ':'')+text('Gewicht ontbreekt'):fmt(m.kg,2)+' kg',volume=m.missingVolume?(m.volume?fmt(m.volume,3)+' m³ · ':'')+text('Maten ontbreken'):fmt(m.volume,3)+' m³';
 const pallets=m.missingVolume?text('Pallets onbekend'):'≈ '+fmt(m.volume/1.44,2)+' '+text('pallets');
 const freight='<span class="purchase-freight-estimates"><span class="purchase-freight-heading">'+esc(text('Geschatte vracht'))+'</span>'+Object.entries(rates).map(([mode,rate])=>`<span class="purchase-freight-option"><b>${esc(text({air:'Luchtvracht',truck:'Truck',sea:'Zeevracht'}[mode]))}</b><span data-supplier-freight="${mode}" title="${esc(text(explanation))}">${m.missingWeight?esc(text('Gewicht ontbreekt')):'≈ '+new Intl.NumberFormat(window.SiteI18n?.locale||'nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(Math.floor(m.kg*rate+.500000001))}</span></span>`).join('')+'</span>';
 const tools=isDraft?action('PDF order','preview',name)+action('Bestel leverancier','order',name)+action('Leeg','clear',name):action('Alles naar te bestellen','add',name);
 return `<details class="purchase-supplier-section purchase-planning-section" data-pp-supplier="${esc(name)}"${local.opened.has(tab+name)?' open':''}><summary><span class="supplier-title"><em>${esc(text('Leverancier'))}</em><strong>${esc(text(name))}</strong></span><span class="purchase-supplier-summary"><span data-purchase-supplier-summary>${fmt(list.length)} SKU · ${fmt(m.qty)} ${esc(text('stuks'))} · ${eur(m.value)}</span><span data-supplier-package-weight>${esc(weight)}</span><span data-supplier-package-volume>${esc(volume)}</span><span data-supplier-pallets title="${esc(text(explanation))}">${esc(pallets)}</span>${freight}</span><span class="supplier-report-score">${esc(text('Geen prestatiegegevens'))}</span><span class="purchase-planning-actions">${tools}</span></summary><div class="workspace-table-scroll"><table class="workspace-table"><thead><tr>${['Artikel','Levertijd','Aantal','Inkoopwaarde','Actie'].map(x=>'<th>'+esc(text(x))+'</th>').join('')}</tr></thead><tbody>${list.map(({p,q})=>`<tr><td>${productLink(p)}</td><td>${p.lead} ${esc(text('dagen'))}</td><td>${isDraft?quantity(p.sku,q):fmt(q)+' '+esc(text('stuks'))}</td><td>${eur(p.cost*q)}</td><td>${isDraft?action('Verwijderen','remove',p.sku):`<button type="button" class="workspace-button" data-w-action="exclude" data-id="${esc(p.sku)}">${esc(text('Uitsluiten'))}</button>`}</td></tr>`).join('')}</tbody></table></div></details>`;
 }).join(''):`<p class="workspace-panel">${esc(text(isDraft?'De bestellijst is leeg. Voeg artikelen toe vanuit Besteladvies.':'Geen artikelen met besteladvies binnen deze filters.'))}</p>`)+`<p class="pp-notice">${esc(text(explanation))}</p></section>`;
}
function refresh(){
 const active=document.activeElement,sku=active?.closest('[data-pp-form]')?.dataset.sku,action=active?.dataset.ppAction,supplier=active?.dataset.supplier;
 window.FullWorkspace.refresh();
 const controls=[...document.querySelectorAll(sku?'[data-pp-form] input':'[data-pp-action]')];
 const target=controls.find(e=>sku?e.closest('form').dataset.sku===sku:e.dataset.ppAction===action&&e.dataset.supplier===supplier);
 if(target)target.focus();else document.querySelector('.pp-root summary')?.focus();
}
document.addEventListener('toggle',event=>{const el=event.target;if(!el.matches?.('[data-pp-supplier]')||!current)return;const key=current.tab+el.dataset.ppSupplier,opened=store(current.s).opened;if(el.open)opened.add(key);else opened.delete(key);},true);
document.addEventListener('input',event=>{if(event.target.matches('[data-pp-form] input'))event.target.setCustomValidity('');});
function dialogue(title,body,commit,label){
 const opener=document.activeElement,dialog=document.createElement('dialog');dialog.className='pp-dialog';dialog.setAttribute('aria-labelledby','pp-dialog-title');
 dialog.innerHTML=`<h2 id="pp-dialog-title">${esc(text(title))}</h2>${body}<div><button type="button" data-pp-cancel>${esc(text('Annuleren'))}</button><button type="button" data-pp-confirm>${esc(text(label))}</button></div>`;
 document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();if(opener?.isConnected)opener.focus();else document.querySelector('.pp-root summary')?.focus();});
 dialog.querySelector('[data-pp-cancel]').onclick=()=>dialog.close();dialog.querySelector('[data-pp-confirm]').onclick=()=>{dialog.querySelector('[data-pp-confirm]').disabled=true;commit();dialog.close();refresh();};dialog.showModal();dialog.querySelector('[data-pp-cancel]').focus();
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-pp-action]');if(!button||!current)return;event.preventDefault();event.stopPropagation();
 const {s,D,items,tab}=current,local=store(s),name=button.dataset.supplier,kind=button.dataset.ppAction;
 const rows=rowsFor(s,D,items,tab).filter(r=>r.p.supplier===name);
 if(kind==='add'){for(const {p,q} of rows)local.draft[p.sku]=q;local.message='Artikelen staan op de bestellijst. Er is nog niets besteld.';refresh();}
 if(kind==='remove'){delete local.draft[name];local.message='Artikel uit de bestellijst verwijderd.';refresh();}
 if(kind==='clear')dialogue('Bestellijst leegmaken?','<p>'+esc(text('Alleen deze leverancier wordt uit de fictieve bestellijst verwijderd.'))+'</p>',()=>{for(const {p} of rows)delete local.draft[p.sku];local.message='Bestellijst voor deze leverancier leeggemaakt.';},'Leeg');
 if(kind==='order'&&rows.length)dialogue('Voorbeeldbestelling bevestigen',`<p>${esc(text(name))} · ${fmt(totals(rows).qty)} ${esc(text('stuks'))} · ${eur(totals(rows).value)}</p><p>${esc(text('Alleen de fictieve bestelling wordt vastgelegd. Er wordt niets verstuurd en geen voorraad ontvangen.'))}</p>`,()=>{for(const {p,q} of rows){if(local.draft[p.sku]!==q)throw Error('Draft changed');D.propose(s,p.sku,q).status='Bevestigd';delete local.draft[p.sku];}local.message='Voorbeeldbestelling vastgelegd bij In bestelling.';},'Voorbeeldbestelling bevestigen');
 if(kind==='preview')dialogue('Voorbeeld orderdocument',`<p>${esc(text('Lokale documentweergave met fictieve gegevens; geen echte PDF-order of leveranciersbericht.'))}</p><p>${esc(text(name))}</p><ul>${rows.map(({p,q})=>`<li>${esc(p.sku)} · ${esc(text(p.name))} · ${fmt(q)} · ${eur(p.cost*q)}</li>`).join('')}</ul><p>${eur(totals(rows).value)}</p>`,()=>{},'Sluiten');
},true);
document.addEventListener('submit',event=>{
 const form=event.target.closest('[data-pp-form]');if(!form||!current)return;event.preventDefault();event.stopPropagation();const q=Number(new FormData(form).get('quantity'));
 if(!Number.isInteger(q)||q<1||q>10000){form.querySelector('input').setCustomValidity(text('Kies een heel aantal van 1 tot 10000.'));form.reportValidity();return;}
 form.querySelector('input').setCustomValidity('');store(current.s).draft[form.dataset.sku]=q;store(current.s).message='Aantal en leverancierstotalen bijgewerkt.';refresh();
},true);
window.DemoPurchasePlanning={view,totals,exportRows:()=>current?[['SKU','Artikel','Leverancier','Aantal','Inkoopwaarde'].map(text),...rowsFor(current.s,current.D,current.items,current.tab).map(({p,q})=>[p.sku,text(p.name),text(p.supplier),q,Math.round(p.cost*100)*q/100])]:[],inspect:()=>current?{draft:{...store(current.s).draft},rows:rowsFor(current.s,current.D,current.items,current.tab).map(r=>({sku:r.p.sku,quantity:r.q,supplier:r.p.supplier})),purchases:current.s.purchases.length,stock:current.s.products.map(p=>({sku:p.sku,stock:p.stock})),purchaseRows:current.s.purchases.map(p=>({...p}))}:null};
})();
