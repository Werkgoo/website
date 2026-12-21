'use strict';
const menuButton = document.querySelector('#menu');
const menuLinks = document.querySelector('#links');
function changeMenu(open){
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'Menu sluiten':'Menu openen');
  menuLinks.classList.toggle('visible',open);
}
menuButton.addEventListener('click',()=>changeMenu(menuButton.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!menuButton.contains(e.target))changeMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuLinks.classList.contains('visible')){changeMenu(false);menuButton.focus()}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.head'))changeMenu(false)});
const choices=document.querySelectorAll('.pick');
for(const btn of choices){
  btn.addEventListener('click',()=>{
    for(const choice of choices) choice.setAttribute('aria-pressed',String(choice===btn));
    for(const slide of document.querySelectorAll('.slide')){
      slide.hidden=slide.dataset.id!==btn.dataset.sample;
      slide.classList.toggle('pop',!slide.hidden);
      if(!slide.hidden){
        document.getElementById('openSample').href=slide.href;
        document.getElementById('openSample').setAttribute('aria-label',slide.getAttribute('aria-label'));
      }
    }
  });
}
