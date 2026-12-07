/* Fictional, browser-only counterpart of the published return request review. */
(()=>{
 'use strict';
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const labels={submitted:'Nieuw',awaiting_reply:'Wacht op antwoord',approved:'Goedgekeurd',rejected:'Afgewezen',cancelled:'Geannuleerd'};
 function ensure(state){
  if(!state.returnReview)state.returnReview={tab:'review',notice:'',rows:[
   {id:'DEMO-R-91',order:'DEMO-O-2091',sku:'DEMO-1005',channel:'bol',status:'submitted',reason:'Defect gemeld',cost:'',email:'koper91@example.test',comment:'De koptelefoon geeft aan één kant geen geluid.',note:'Controleer eerst welke aansluiting is gebruikt.',message:'',sent:[]},
   {id:'DEMO-R-92',order:'DEMO-O-2092',sku:'DEMO-1006',channel:'amazon_nl',status:'submitted',reason:'Voldoet niet aan verwachting',cost:'paid',email:'koper92@example.test',comment:'Het product past niet bij mijn gebruik.',note:'',message:'',sent:[]},
   {id:'DEMO-R-93',order:'DEMO-O-2093',sku:'DEMO-1002',channel:'bol',status:'awaiting_reply',reason:'Defect gemeld',cost:'free',email:'koper93@example.test',comment:'De lader werkt niet met mijn telefoon.',note:'Wacht op toelichting over de kabel.',message:'',sent:['Met welke kabel heb je de lader geprobeerd?']}
  ]};return state.returnReview;
 }
 function apply(state,id,action,data={}){
  const model=ensure(state),row=model.rows.find(r=>r.id===id);
  if(!row||!['submitted','awaiting_reply'].includes(row.status))return false;
  const message=String(data.message||'').trim();
  if(action==='contact'){
   if(!message)throw Error('Vul de toelichting voor de klant in.');
   if(message.length>4000)throw Error('De toelichting mag maximaal 4000 tekens bevatten.');
   if(!/@example\.test$/.test(row.email))throw Error('Geen bruikbaar fictief contactadres.');
   if(row.status==='awaiting_reply'&&row.sent.at(-1)===message)return false;
   row.sent.push(message);row.status='awaiting_reply';row.message='';model.tab='waiting';model.openId=id;
   model.notice='Voorbeeldbericht opgeslagen. Er is niets verstuurd. De aanvraag wacht op antwoord.';
  }else if(['approved','rejected','cancelled'].includes(action)){
   if(action==='approved'&&!['free','paid'].includes(row.cost))throw Error('Kies wie de retourzending betaalt voordat je goedkeurt.');
   if(action!=='approved'&&data.notify&&!message)throw Error('Vul de toelichting voor de klant in. Interne notities worden niet meegestuurd.');
   row.note=String(data.note||'').slice(0,4000);row.status=action;
   if(action!=='approved'&&data.notify)row.sent.push(message);
   if(action==='approved'&&!state.returns.some(r=>r.id===id))state.returns.push({id,sku:row.sku,channel:row.channel,qty:1,reason:row.reason,sellable:false,received:false});
   model.notice='Voorbeeldbeslissing opgeslagen. Geen label, terugbetaling of extern bericht aangemaakt.';
  }else return false;
  return true;
 }
 function view(state,D){
  const model=ensure(state),review=model.rows.filter(r=>r.status==='submitted'),waiting=model.rows.filter(r=>r.status==='awaiting_reply'),handled=model.rows.filter(r=>!['submitted','awaiting_reply'].includes(r.status));
  const card=r=>{
   const active=['submitted','awaiting_reply'].includes(r.status),p=D.product(state,r.sku),ch=D.channels.find(c=>c.id===r.channel);
   return `<details class="return-intake-row" data-review-id="${r.id}"${model.openId===r.id?' open':''}><summary class="return-intake-summary"><span class="return-intake-order"><strong>${r.id}</strong><small>Order ${r.order}</small><small>Aangemeld 7 december 2026</small><span class="return-intake-channel"><img src="${escape(ch.logo)}" alt="${escape(ch.label)}" width="76" height="30"></span></span><span class="return-intake-product"><strong>${escape(p.name)}</strong><small>${r.sku} · 1 stuk(s)</small></span><span class="return-intake-reason">${escape(r.reason)}<small>${r.cost==='free'?'Gratis retour':r.cost==='paid'?'Klant betaalt':'Nog te kiezen'}</small></span><span class="return-intake-status" data-status="${r.status}">${labels[r.status]}</span></summary>
   <div class="return-intake-body"><section class="return-review-summary"><dl class="return-date-facts"><div><dt>Besteldatum</dt><dd>28 november 2026</dd></div><div><dt>Aangemeld</dt><dd>7 december 2026</dd></div><div><dt>Gewenst</dt><dd>Terugbetaling</dd></div></dl><span class="return-cost-badge" data-cost="${r.cost}"><strong>${r.cost==='free'?'Gratis retour':r.cost==='paid'?'Klant betaalt':'Nog te kiezen'}</strong></span></section>
   <details class="return-intake-section"><summary>Producthulp bekijken</summary><p>${escape(r.comment)}</p></details>
   ${active?`<form data-demo-review-form class="return-intake-review"><fieldset class="return-cost-choice"><legend>Retourkosten</legend><div class="return-cost-buttons">${['free','paid'].map(cost=>`<button type="button" data-demo-return-cost="${cost}" data-cost="${cost}" aria-pressed="${r.cost===cost}">${cost==='free'?'Gratis retour':'Klant betaalt'}</button>`).join('')}</div></fieldset>
   <details class="return-intake-section return-review-details"><summary>Beoordeling en bericht aan klant <span>Aanpassen</span></summary><div class="return-review-details-body"><label>Interne notitie (optioneel)<textarea name="note" maxlength="4000" rows="2">${escape(r.note)}</textarea></label><div class="return-intake-context"><span>Contactadres: ${escape(r.email)}</span><span>Gewenst: <strong>Terugbetaling</strong></span></div></div></details>
   <div class="return-decision-mail"><label><input type="checkbox" name="notify" checked> Klant informeren bij afwijzen of annuleren</label><label>Toelichting voor de klant (komt in de e-mail)<textarea name="message" maxlength="4000" rows="3" placeholder="Alleen de uitleg die de klant mag ontvangen">${escape(r.message)}</textarea></label><button type="submit" name="action" value="contact" formnovalidate class="return-review-contact">Klant mailen</button></div>
   <div class="return-intake-save"><button type="submit" name="action" value="approved" class="return-review-approve">Goedkeuren</button><button type="submit" name="action" value="rejected" class="return-review-reject">Afwijzen</button><button type="submit" name="action" value="cancelled" class="return-review-cancel">Aanvraag annuleren</button></div><p role="status" class="return-review-message" aria-live="polite"></p></form>`:''}
   <details class="return-intake-section"><summary>Antwoorden en foto’s <span>0 foto’s</span></summary><p>${escape(r.comment)}</p></details><details class="return-intake-section"><summary>E-mailafhandeling <span>Voorbeeldberichten</span></summary>${r.sent.length?r.sent.map(text=>`<p>${escape(text)}</p>`).join(''):'<p>Geen voorbeeldberichten.</p>'}</details>
   ${!active&&r.note?`<details class="return-intake-section"><summary>Interne notitie (optioneel)</summary><p data-demo-internal-note>${escape(r.note)}</p></details>`:''}
   ${r.status==='approved'?'<button type="button" data-full-page="retouren" data-full-tab="processing">Naar retourverwerking →</button>':''}</div></details>`;
  };
  return `<div class="return-intake demo-return-review"><section class="panel return-intake-toolbar"><div><p class="eyebrow">Fase 1 · aanvragen behandelen</p><h1>Retouraanvragen</h1></div></section><p class="return-intake-help">Fictieve aanvragen. Alle handelingen blijven in deze browser. Er worden geen e-mails, labels of terugbetalingen aangemaakt.</p><p role="status" class="demo-return-notice">${escape(model.notice)}</p><div class="return-intake-tabs" role="tablist" aria-label="Retouraanvragen">${[['review','Te beoordelen',review.length],['waiting','Wacht op antwoord',waiting.length]].map(([id,label,count])=>`<button type="button" role="tab" id="demo-return-${id}-tab" aria-controls="demo-return-${id}-panel" aria-selected="${model.tab===id}" tabindex="${model.tab===id?0:-1}" data-demo-return-tab="${id}"><span>${label}</span><span class="return-intake-count">${count}</span></button>`).join('')}</div><div id="demo-return-review-panel" role="tabpanel" aria-labelledby="demo-return-review-tab" class="return-intake-list"${model.tab==='review'?'':' hidden'}>${review.map(card).join('')||'<p class="return-intake-empty">Geen aanvragen om te beoordelen.</p>'}${handled.length?`<details class="return-intake-handled"><summary>In behandeling en afgerond <span>${handled.length}</span></summary>${handled.map(card).join('')}</details>`:''}</div><div id="demo-return-waiting-panel" role="tabpanel" aria-labelledby="demo-return-waiting-tab" class="return-intake-list"${model.tab==='waiting'?'':' hidden'}>${waiting.map(card).join('')||'<p class="return-intake-empty">Geen aanvragen die wachten op een antwoord.</p>'}</div></div>`;
 }
 function mount(root,state,D,refresh){
  const host=root.querySelector('.demo-return-review');if(!host||host.dataset.bound)return;host.dataset.bound='true';
  const tabs=[...host.querySelectorAll('[data-demo-return-tab]')];
  const select=tab=>{ensure(state).tab=tab.dataset.demoReturnTab;tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;host.querySelector('#'+t.getAttribute('aria-controls')).hidden=!active;});};
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?1:(i+1)%2;select(tabs[n]);tabs[n].focus();});});
  host.querySelectorAll('[data-demo-return-cost]').forEach(button=>button.addEventListener('click',()=>{const row=ensure(state).rows.find(r=>r.id===button.closest('[data-review-id]').dataset.reviewId);row.cost=button.dataset.demoReturnCost;button.closest('.return-cost-buttons').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  host.querySelectorAll('[data-demo-review-form]').forEach(form=>form.addEventListener('submit',e=>{
   e.preventDefault();e.stopPropagation();const row=form.closest('[data-review-id]'),data=Object.fromEntries(new FormData(form));data.notify=form.elements.notify.checked;
   try{apply(state,row.dataset.reviewId,e.submitter.value,data);refresh();}
   catch(error){const status=form.querySelector('[role=status]');status.textContent=error.message;status.setAttribute('role','alert');const action=e.submitter.value;if((action==='contact'||(['rejected','cancelled'].includes(action)&&data.notify))&&!String(data.message||'').trim())form.elements.message.focus();else if(action==='approved')form.querySelector('[data-demo-return-cost]').focus();}
  }));
 }
 window.DemoReturnReview={ensure,apply,view,mount};
})();
