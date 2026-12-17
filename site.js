'use strict';

const menu = document.querySelector('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? '关闭菜单' : '打开菜单');
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded')==='false'));
document.addEventListener('click',event=>{
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event=>{
  if(event.key==='Escape' && menu.getAttribute('aria-expanded')==='true') {
    toggleMenu(false);
    menu.focus();
  }
});
const dialog = document.querySelector('dialog');
document.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',()=>dialog.showModal()));
dialog.addEventListener('click',event=>{
  const rect=dialog.getBoundingClientRect();
  if(event.target===dialog && (event.clientX<rect.left || event.clientX>rect.right ||
    event.clientY<rect.top || event.clientY>rect.bottom)) dialog.close();
});
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  const output=button.closest('dialog,section').querySelector('.feedback');
  clearTimeout(output.timer);
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    output.textContent=button.getAttribute('aria-label').slice(2)+'已复制';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(button.parentElement);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    output.textContent='已选中内容，请手动复制';
  }
  output.timer=setTimeout(()=>{output.textContent=''},2200);
}));

const filters = document.querySelectorAll('.filters button');
filters.forEach((filter,i)=>filter.addEventListener('click',()=>{
  filters.forEach(button=>button.setAttribute('aria-pressed',String(button===filter)));
  document.querySelectorAll('.list article').forEach(article=>{
    article.hidden=i!==0 && article.dataset.category!==filter.textContent;
  });
}));

