(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const form=el('aanvraagForm');
 const field=key=>form.elements.namedItem(key);
 const value=key=>field(key)?.value?.trim()||'';
 const sections=[...form.querySelectorAll('.step')];
 const bar=document.querySelector('.progress');
 const back=form.querySelector('.prev'), next=form.querySelector('.next'), send=el('submit');
 const sectors=JSON.parse(el('sectorData').textContent);
 const looks={bouw:'Strak en rustig',horeca:'Warm en speels',salon:'Zacht en elegant',sport:'Stoer en krachtig',vrij:'Nutel stelt een stijl voor'};
 const goals={
  'Bellen':['Welk nummer mogen bezoekers bellen?','tel','Bijvoorbeeld 06 12345678','Bel ons'],
  'WhatsApp sturen':['Welk nummer gebruik je voor WhatsApp?','tel','Vul het nummer in met landcode','Stuur een appje'],
  'Offerte aanvragen':['Op welk mailadres wil je offerteaanvragen krijgen?','email','offerte@jouwbedrijf.nl','Vraag een offerte'],
  'Afspraak boeken':['Wat is je boekingslink, nummer of mailadres?','text','Link naar je agenda of contactgegevens','Maak een afspraak'],
  'Reserveren':['Waar kunnen bezoekers reserveren?','text','Reserveringslink, telefoon of mailadres','Reserveer'],
  'Mailen':['Welk mailadres mogen bezoekers gebruiken?','email','info@jouwbedrijf.nl','Mail ons'],
  'Langskomen':['Wat is het openbare bezoekadres?','text','Straat, huisnummer en plaats','Bekijk de route'],
  'Andere actie':['Wat moet de knop doen?','text','Bijvoorbeeld onze online menukaart openen','Meer informatie']
 };
 const known=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const sample=new URLSearchParams(location.search).get('voorbeeld');
 if(known(looks,sample)&&sample!=='vrij'){
   field('stijl').value=sample;
   el('chosen').hidden=false;
 }
 let at=0, working=false, previousSector='', previousGoal='', editing=false, reviewedSector='';
 const sectorAnswers=new Map(), destinations=new Map();
 const mobile=window.matchMedia('(max-width:850px)');
 const side=document.querySelector('.guide'), block=document.querySelector('.guideInner'), slot=document.querySelector('.inlineSketch');
 function moveSketch(){
   const inline=mobile.matches&&at===2;
   const target=inline?slot:side;
   if(block.parentElement!==target)target.append(block);
   side.hidden=inline;
 }
 mobile.addEventListener?.('change',moveSketch);
 const update=()=>{
   const industry=value('branche'), action=value('actie'), style=value('stijl');
   const group=known(sectors,industry)?sectors[industry]:null;
   const choice=known(goals,action)?goals[action]:null;
   const custom=industry==='Andere branche';
   const image=style==='vrij'?(group?.[0]||'bouw'):style;
   el('otherBox').hidden=!custom;
   field('vak').required=custom;
   field('vak').disabled=!custom;
   if(industry!==previousSector){
     if(previousSector)sectorAnswers.set(previousSector,field('branchedetails').value);
     field('branchedetails').value=sectorAnswers.get(industry)||'';
   }
   if(action!==previousGoal){
     if(previousGoal)destinations.set(previousGoal,field('bestemming').value);
     field('bestemming').type='text';
     field('bestemming').value=destinations.get(action)||'';
     field('bestemming').setCustomValidity('');
     field('bestemming').removeAttribute('aria-invalid');
   }
   previousGoal=action;previousSector=industry;
   el('sectorLabel').textContent=group?.[1]||'Wat vragen klanten je vaak?';
   el('branchQ').value=el('sectorLabel').textContent;
   field('branchedetails').placeholder=group?.[2]||'Bijvoorbeeld prijzen of openingstijden.';
   el('goalField').hidden=!choice;
   if(choice){
     el('goalLabel').textContent=choice[0];
     if(field('bestemming').type!==choice[1])field('bestemming').type=choice[1];
     field('bestemming').placeholder=choice[2];
   }
   if(!el('chosen').hidden)el('chosen').textContent=style==='vrij'?'Nutel stelt een stijl voor.':'Je koos voor '+looks[style].toLowerCase()+'. Dit kun je aanpassen in stap 3.';
   el('brand').textContent=value('bedrijf')||'Jouw bedrijf';
   el('customInfo').hidden=true;
   el('headline').textContent=group?.[3]||'Een eerste indruk.';
   el('actionText').textContent=choice?.[3]||'Neem contact op';
   el('concept').className='poster '+image;
   const photo=group?.[5]||'overig';
   const imageName=known(looks,photo)?photo:'branche/'+photo;
   const src='/assets/'+imageName+'.webp';
   if(el('photo').getAttribute('src')!==src)el('photo').setAttribute('src',src);
   const area=value('regio');
   el('structure').textContent=group?'Indeling voor '+(value('bedrijf')||'jouw bedrijf')+'. '+group[4]+', over ons, '+(area?'werkgebied en ':'')+'contact.':'Kies je branche en bekijk een mogelijke indeling.';
   moveSketch();
 };
 function line(box,tag,text){
    const node=document.createElement(tag);node.textContent=text;box.append(node);return node;
 }
 const fileName=key=>field(key).files?.[0]?.name||'';
 function details(){
   return [
     [['Bedrijf',value('bedrijf')],['Branche',value('branche')==='Andere branche'?value('vak'):value('branche')],['Aanbod',value('aanbod')],['Regio',value('regio')]],
     [['Hoofdactie',value('actie')],['Openbare gegevens',value('bestemming')],['Branchegegevens',value('branchedetails')],['Waarom jij',value('voordeel')]],
     [['Stijl',looks[value('stijl')]],['Inspiratie',value('inspiratie')],['Logo',fileName('logo')],['Foto',fileName('foto')],['Portfolio',value('beeldlink')],['Materiaal',value('materiaal')]],
     [['Contactpersoon',value('naam')],['E-mailadres',value('email')],['Telefoon',value('telefoon')],['Hosting',value('hosting')],['Website',value('domein')],['Overig',value('extra')]]
   ];
 }
 function review(){
   reviewedSector=value('branche');
   const summary=el('review');summary.replaceChildren();
   details().forEach((items,i)=>{
     const div=line(summary,'div','');div.className='reviewBlock';
     const top=line(div,'div','');top.className='reviewTitle';
     line(top,'h3',sections[i].dataset.name);
     const edit=line(top,'button','Wijzigen');edit.type='button';
     edit.setAttribute('aria-label',sections[i].dataset.name+' wijzigen');
     edit.addEventListener('click',()=>{editing=true;go(i)});
     const dl=line(div,'dl','');
     for(const [name,v] of items)if(v){line(dl,'dt',name);line(dl,'dd',v)}
   });
   const needs=[];
   if(!value('bestemming'))needs.push('Bestemming van de contactknop');
   if(!value('regio'))needs.push('Werkgebied indien van toepassing');
   if(!value('branchedetails'))needs.push(el('branchQ').value);
   if(!fileName('foto')&&!value('beeldlink'))needs.push('Beeldkeuze afstemmen');
   if(!value('hosting')||!value('domein'))needs.push('Domein en hosting bespreken');
   el('missing').value=needs.join(' | ')||'Controleer aangeleverde gegevens';
   el('plan').value='Bedrijfswebsite, één pagina. '+el('structure').textContent+' Primaire actie: '+value('actie')+'. Stijl: '+looks[value('stijl')]+'.';
   const additional=[];
   if(!value('bestemming'))additional.push('waar je contactknop naartoe gaat');
   if(!value('branchedetails'))additional.push('de details over je branche');
   if(!fileName('foto')&&!value('beeldlink')&&value('materiaal')!=='Ik wil graag een voorstel')additional.push('je beeldmateriaal');
   if(additional.length){
     const last=additional.pop();
     line(summary,'p','Je kunt '+(additional.length?additional.join(', ')+' en ':'')+last+' later doorgeven.').className='followup';
   }
 }
 function clearError(){
   el('error').hidden=true;el('error').replaceChildren()
 }
 function fail(message){
    el('error').hidden=false;el('error').textContent=message;
 }
 function go(index,initial=false){
   at=index;clearError();update();
   sections.forEach((s,i)=>s.hidden=i!==at);
   const last=at===sections.length-1;
   if(last){editing=false;review()}
   el('steps').value=at+1;
   el('counter').textContent='Stap '+(at+1)+' van '+sections.length;
   el('stepName').textContent=sections[at].dataset.name;
   back.hidden=at===0;
   next.hidden=last;
   next.textContent=editing?'Terug naar controle':at===3?'Controleer aanvraag':'Volgende stap';
   send.hidden=!last;
   if(!initial){
     sections[at].querySelector('h2').focus({preventScroll:true});
     bar.scrollIntoView({block:'start',behavior:'instant'});
   }
 }
 function validate(i){
   const uploads=['logo','foto'].map(n=>field(n).files?.[0]).filter(Boolean);
   const total=uploads.reduce((sum,f)=>sum+f.size,0);
   for(const node of sections[i].querySelectorAll('input,textarea,select')){
     if(node.disabled)continue;
     node.setCustomValidity('');
     const text=node.value.trim();
     if(node.required&&!text&&node.type!=='radio')node.setCustomValidity(node.tagName==='SELECT'?'Kies een branche.':'Vul dit veld in.');
     if(node.type==='email'&&text&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text))node.setCustomValidity('Controleer het e-mailadres.');
     if(node.type==='tel'&&text&&(!/^[+0-9()\s.-]+$/.test(text)||text.replace(/\D/g,'').length<7||text.replace(/\D/g,'').length>15))node.setCustomValidity('Controleer het telefoonnummer.');
     if(node.type==='url'&&text&&!/^https?:\/\/[^\s]+$/i.test(text))node.setCustomValidity('Vul een link in die begint met https://');
     if(node.type==='file'&&node.files?.[0]){
       const f=node.files[0];
       if(!/\.(png|webp|jpe?g)$/i.test(f.name)||!/^image\/(png|webp|jpeg)$/i.test(f.type)||!f.size)node.setCustomValidity('Kies een JPG, PNG of WebP bestand.');
       if(total>7000000)node.setCustomValidity('Kies kleinere bestanden, samen maximaal 7 MB.');
     }
     if(!node.checkValidity()){
       if(at!==i){editing=false;go(i)}
       if(node.closest('details'))node.closest('details').open=true;
       node.setAttribute('aria-invalid','true');
       const isChoice=node.type==='radio';
       const warning=isChoice?'Kies wat een bezoeker op je website moet kunnen doen.':node.validationMessage;
       fail(warning);
       node.focus();
       if(!isChoice)node.reportValidity();
       return false;
     }
   }
   return true;
 }
 function nextStep(){
    if(!validate(at))return;
    if(editing&&at===0&&reviewedSector!==value('branche')){go(1);return}
    if(editing){
      for(let i=0;i<4;i++)if(!validate(i))return;
    }
    go(editing?4:at+1)
 }
 function onInput(e){
   e.target.removeAttribute('aria-invalid');
   if(e.target.name==='actie')for(const radio of field('actie'))radio.removeAttribute('aria-invalid');
   if(e.target.setCustomValidity)e.target.setCustomValidity('');
   clearError();update();
   if(editing&&at===0)next.textContent=reviewedSector!==value('branche')?'Naar branchevraag':'Terug naar controle';
 }
 form.addEventListener('input',onInput);
 form.addEventListener('change',onInput);
 back.addEventListener('click',()=>{editing=false;go(Math.max(at-1,0))});
 next.addEventListener('click',nextStep);
 form.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&at<4&&e.target.matches('input:not([type=file])')&&!e.isComposing){
     e.preventDefault();nextStep()
   }
 });
 function textCopy(){
   const rows=['Nutel, websiteaanvraag '+el('code').value];
   for(const items of details())for(const [title,v] of items)if(v)rows.push(title+': '+v);
   const file=new Blob([rows.join('\n')],{type:'text/plain;charset=utf-8'});
   const url=URL.createObjectURL(file), a=document.createElement('a');
   a.href=url;a.download='Nutel-aanvraag.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
 }
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(working)return;
   if(at!==4){nextStep();return}
   for(let i=0;i<4;i++)if(!validate(i))return;
   if(value('extra-fax'))return;
   clearError();review();
   if(!el('code').value)el('code').value='NU-'+(crypto.randomUUID?.().slice(0,8)||Date.now().toString(36)).toUpperCase();
   const body=new FormData(form);
   body.set('form-name','website-99');
   const hasFiles=!!(fileName('logo')||fileName('foto'));
   for(const name of ['logo','foto'])if(!fileName(name))body.delete(name);
   working=true;send.disabled=back.disabled=true;send.textContent='Even versturen…';
   for(const button of el('review').querySelectorAll('button'))button.disabled=true;
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),35000);
   try{
     const response=await fetch('/',{method:'POST',body:hasFiles?body:new URLSearchParams(body),signal:controller.signal});
     if(!response.ok)throw Error('Niet ontvangen');
     form.reset();location.replace('/bedankt')
   }catch{
     fail('We konden de ontvangst niet bevestigen. Je antwoorden staan er nog. Probeer het opnieuw of mail je aanvraag met eventuele bestanden naar info@nutel.nl. ');
     const btn=line(el('error'),'button','Download je antwoorden');btn.type='button';btn.addEventListener('click',textCopy);
     working=false;send.disabled=back.disabled=false;send.textContent='Verstuur aanvraag';
     for(const button of el('review').querySelectorAll('button'))button.disabled=false;
     el('error').scrollIntoView({block:'center'});
   }finally{clearTimeout(timeout)}
 });
 form.noValidate=true;form.classList.add('wizard');bar.hidden=false;
 go(0,true);
})();
