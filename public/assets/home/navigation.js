(() => {
  const header = document.querySelector('header');
  const menu = header.querySelector('details');
  const button = menu.querySelector('summary');
  document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;button.focus()}});
  header.addEventListener('focusin',()=>header.classList.remove('hide'));
})();
