// Four quiz options share one generated contact sheet. Render only the requested
// square, including in review and sharing, so adjacent options cannot leak.
const panels=new Map();

export function choiceImageUrl(question,choice){
 const source=question.choiceImages[choice];
 if(!question.choiceImageCells)return Promise.resolve(source);
 const cell=question.choiceImageCells[choice],key=source+':'+cell;
 if(!panels.has(key)){
  const task=(async()=>{
   const sheet=new Image();sheet.src=source;await sheet.decode();
   const inset=3; // Exclude contact-sheet separators from every option.
   const left=Math.round((cell%2)*sheet.naturalWidth/2)+inset;
   const top=Math.round(Math.floor(cell/2)*sheet.naturalHeight/2)+inset;
   const right=Math.round((cell%2+1)*sheet.naturalWidth/2)-inset;
   const bottom=Math.round((Math.floor(cell/2)+1)*sheet.naturalHeight/2)-inset;
   const canvas=document.createElement('canvas');canvas.width=right-left;canvas.height=bottom-top;
   canvas.getContext('2d').drawImage(sheet,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
   return canvas.toDataURL('image/png');
  })();
  panels.set(key,task);
  task.catch(()=>panels.delete(key));
 }
 return panels.get(key);
}

export function setChoiceImage(image,question,choice){
 image.dataset.choiceImage=question.id+':'+choice;
 image.alt=question.options[choice];
 image.draggable=false;
 image.style.objectFit=question.choiceImageCells?'contain':'';
 if(!question.choiceImageCells){image.src=question.choiceImages[choice];return;}
 image.removeAttribute('src');
 const request=image.dataset.choiceImage;
 choiceImageUrl(question,choice).then(source=>{
  if(image.dataset.choiceImage===request)image.src=source;
 }).catch(()=>{if(image.dataset.choiceImage===request)image.alt='圖片未能載入，請重新整理。';});
}
