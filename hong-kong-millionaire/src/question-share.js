import {choiceImageUrl} from './choice-image.js';
import {shuffleChoices} from './choice-order.js';
// Deliberate question sharing is separate from the spoiler-free daily score card.
export function questionShareText(q,url){
 return `${q.sharePrompt??'呢啲香港日常設計，你又留意過未？'}\n\n${q.textQuestion??q.question}\n${shuffledOptions(q).map((option,i)=>'ABCD'[i]+'）'+option).join('\n')}\n\n香港百萬富翁・題目分享（不附答案）\n${url}`;
}
function shuffledOptions(q){return q.choiceImages?shuffleChoices().map(i=>q.options[i]):q.options;}
function lines(ctx,text,width){
 const result=[];let line='';
 for(const character of text){if(line&&ctx.measureText(line+character).width>width){result.push(line);line='';}line+=character;}
 if(line)result.push(line);return result;
}
export async function createQuestionCard(q,artURL){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)throw Error('canvas-unavailable');
 const font=size=>`${size}px system-ui, sans-serif`,width=936;
 ctx.font=font(36);const questionLines=lines(ctx,q.textQuestion??q.question,width);
 ctx.font=font(29);const options=q.choiceImages?[]:q.options.map((option,i)=>lines(ctx,'ABCD'[i]+'）'+option,width-44));
 const questionY=q.textOnly?222:694;
 canvas.width=1080;canvas.height=questionY+questionLines.length*51+50+options.reduce((height,value)=>height+value.length*43+24,0)+112;
 ctx.fillStyle='#fff5dc';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.strokeStyle='#243335';ctx.lineWidth=7;ctx.strokeRect(25,25,canvas.width-50,canvas.height-50);
 ctx.fillStyle='#d64b38';ctx.fillRect(63,42,954,62);
 const write=(value,x,y,size,color='#293f53')=>{ctx.font=font(size);ctx.fillStyle=color;ctx.fillText(value,x,y);};
 write('香港百萬富翁 · 考考朋友',72,86,43,'#fff5dc');
 write('含題目、不附答案；想留低驚喜，可以明日再分享。',72,137,25,'#526c74');
 if(q.choiceImages){
  const images=await Promise.all(shuffleChoices().map(async index=>{
   const image=new Image();image.src=await choiceImageUrl(q,index);await image.decode();return image;
  }));
  images.forEach((image,i)=>{
   const x=72+(i%2)*474,y=190+Math.floor(i/2)*217;
   const scale=Math.min(462/image.naturalWidth,204/image.naturalHeight);
   const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
   ctx.drawImage(image,x+(462-w)/2,y+(204-h)/2,w,h);
   ctx.fillStyle='#fff5dc';ctx.fillRect(x,y,40,38);
   write('ABCD'[i],x+10,y+28,25);
  });
  write('AI 合成示意相 · 比較題目指定嘅細節',72,653,23,'#526c74');
 }else if(!q.textOnly){
  const image=new Image();image.src=artURL;await image.decode();
  // Rasterize the whole SVG first: source-rectangle handling for SVGs without
  // explicit width/height differs between browsers and can otherwise crop empty space.
  const raster=document.createElement('canvas');raster.width=800;raster.height=500;
  const rasterContext=raster.getContext('2d');if(!rasterContext)throw Error('canvas-unavailable');
  rasterContext.drawImage(image,0,0,800,500);
  const iw=raster.width,ih=raster.height;
  const crop={x:0,y:0,width:iw,height:ih};
  const scale=Math.min(936/crop.width,430/crop.height),dw=crop.width*scale,dh=crop.height*scale;
  ctx.drawImage(raster,crop.x,crop.y,crop.width,crop.height,72+(936-dw)/2,190+(430-dh)/2,dw,dh);
  ctx.strokeStyle='#243335';ctx.lineWidth=4;ctx.strokeRect(72,190,936,430);
  write('香港街角，留意畫面細節',72,653,23,'#526c74');
 }
 let y=questionY;
 for(const line of questionLines){write(line,72,y,36);y+=51;}
 y+=26;
 for(const option of options){
  const h=option.length*43+14;ctx.fillStyle='#fffaf0';ctx.fillRect(72,y-32,936,h);
  ctx.strokeStyle='#53715a';ctx.lineWidth=2;ctx.strokeRect(72,y-32,936,h);
  for(const line of option){write(line,94,y,29);y+=43;}y+=24;
 }
 write('每日兩局，挑戰你嘅香港知識。',72,canvas.height-56,27);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('image-unavailable')),'image/png'));
}
