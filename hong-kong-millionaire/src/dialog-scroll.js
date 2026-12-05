function scrollRestorer(dialogs){
 const page={left:window.scrollX,top:window.scrollY};
 const positions=dialogs.map(dialog=>({dialog,left:dialog.scrollLeft,top:dialog.scrollTop}));
 return ()=>{
  for(const {dialog,left,top} of positions)if(dialog.open)dialog.scrollTo({left,top,behavior:'instant'});
  window.scrollTo({...page,behavior:'instant'});
 };
}
export function withDialogScroll(dialog,render){
 const restore=scrollRestorer(dialog?[dialog]:[]);
 try{return render();}finally{restore();}
}
export function openModal(dialog){
 if(dialog.open)return;
 const restore=scrollRestorer([...document.querySelectorAll('dialog[open]')]);
 dialog.addEventListener('close',restore,{once:true});
 dialog.showModal();
 restore();
}
