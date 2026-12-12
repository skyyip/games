import {readFile,writeFile,mkdir,rm,copyFile,readdir,chmod} from 'node:fs/promises';
import {resolve,dirname,relative,extname,posix} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {applySeo,writeDiscovery} from './seo.mjs';
import {siteUrl,games} from './game-catalog.mjs';
import {serviceWorkerSource} from './service-worker-source.mjs';
const repo=resolve(import.meta.dirname,'..'),out=resolve(process.argv[2]||resolve(repo,'_site')),base=process.env.PLAYGROUND_BASE_PATH||'/',esbuild=await import(process.env.BBL_ESBUILD_MODULE||'esbuild');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12),slash=s=>s.replaceAll('\\','/');
if(out===repo||!out.startsWith(repo+'/')&&!out.startsWith('/tmp/'))throw Error('Unsafe build directory');
await rm(out,{recursive:true,force:true});await mkdir(resolve(out,'assets'),{recursive:true});
// Include new, non-ignored files so added question artwork works before its first commit.
let tracked;try{tracked=execFileSync('git',['ls-files','--cached','--others','--exclude-standard'],{cwd:repo,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim().split('\n');}catch{tracked=(await allFiles(repo)).map(f=>slash(relative(repo,f))).filter(f=>!f.includes('node_modules/')&&!f.startsWith('_site/'));}
// Registered new games must be previewable before their first commit.
tracked=[...new Set([...tracked,...games.flatMap(game=>[game.slug+'/index.html',game.slug+'/manifest.webmanifest'])])];
const pages=tracked.filter(n=>n==='index.html'||/^[^/]+\/index\.html$/.test(n));
const assetFiles=tracked.filter(n=>/\.(png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|wav|mp3)$/i.test(n)&&!n.startsWith('hong-kong-millionaire/assets/fonts/demo/'));
// Also include newly introduced assets before their first commit.
for(const n of ['grid-rush/assets/fonts/Iansui.woff2'])if(!assetFiles.includes(n))assetFiles.push(n);
const assetMap=new Map();
for(const name of assetFiles){const bytes=await readFile(resolve(repo,name)),ext=extname(name),file=`assets/${posix.basename(name,ext)}-${hash(bytes)}${ext}`;assetMap.set(name,file);await writeFile(resolve(out,file),bytes);}
function localPath(url,owner){if(!url||/^(https?:|data:|#|blob:|mailto:)/.test(url))return null;const clean=url.split(/[?#]/)[0];return slash(relative(repo,resolve(dirname(resolve(repo,owner)),clean)));}
function assetUrl(url,owner){const key=localPath(url,owner);return assetMap.has(key)?base+assetMap.get(key):url;}
const html=new Map(),modules=new Set(),classic=new Set(),css=new Set();
for(const page of pages){let text=applySeo(await readFile(resolve(repo,page),'utf8'),page);text=text.replaceAll(siteUrl+'grid-rush/assets/icons/icon-512.png',new URL(base+assetMap.get('grid-rush/assets/icons/icon-512.png'),siteUrl).href);html.set(page,text);for(const tag of text.matchAll(/<(script|link)\b[^>]*>/gi)){const src=tag[0].match(/\b(?:src|href)=["']([^"']+)["']/)?.[1],name=localPath(src,page);if(!name)continue;if(tag[1].toLowerCase()==='script')( /type=["']module/.test(tag[0])?modules:classic).add(name);else if(/rel=["']stylesheet/.test(tag[0]))css.add(name);}}
const inlineModules=new Map(),inlineDefinitions=new Map();
for(const [page,text]of html){const defs=[];let index=0;for(const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc\s*=/.test(m[1])||!/type=["']module/.test(m[1]))continue;const name=page.replace(/index\.html$/,'index-pg-inline-'+(index++)+'.js');inlineModules.set(resolve(repo,name),m[2]);modules.add(name);defs.push({tag:m[0],name});}inlineDefinitions.set(page,defs);}
const inputAssets=new Map();
const assetNames=new Set([...assetMap.values()].map(path=>base+path));
const plugin={name:'site-asset-paths',setup(api){
 api.onResolve({filter:/\.(?:woff2?|ttf|png|jpe?g|svg|webp|gif|ico)$/i},args=>assetNames.has(args.path)?{path:args.path,external:true}:undefined);
 api.onLoad({filter:/\.css$/},async args=>{const name=slash(relative(repo,args.path)),used=new Set();let source=await readFile(args.path,'utf8');source=source.replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/g,(all,q,url)=>{const key=localPath(url.trim(),name);if(!assetMap.has(key))return all;used.add(assetMap.get(key));return `url("${base+assetMap.get(key)}")`;});inputAssets.set(name,used);return {contents:source,loader:'css'};});
api.onResolve({filter:/-pg-inline-\d+\.js$/},args=>{const p=resolve(args.resolveDir||repo,args.path);if(inlineModules.has(p))return {path:p};});api.onLoad({filter:/\.js$/},async args=>{let source=inlineModules.get(args.path)??await readFile(args.path,'utf8');const name=slash(relative(repo,args.path)),used=new Set();
 if(source.includes('serviceWorker.register')){source=source.replace(/new URL\(['"]\.\.\/sw\.js['"],\s*import\.meta\.url\)/g,"new URL(window.PLAYGROUND_RELEASE.worker,new URL(window.PLAYGROUND_RELEASE.base,document.baseURI))");source=source.replace(/serviceWorker\.register\(['"]\.\/sw\.js['"]\)/g,"serviceWorker.register(new URL(window.PLAYGROUND_RELEASE.worker,new URL(window.PLAYGROUND_RELEASE.base,document.baseURI)))");}

 source=source.replace(/(["'`])([^"'`\n]+\.(?:png|jpe?g|webp|gif|svg|ico|wav|mp3))(\?[^"'`\n]*)?\1/g,(all,quote,url,query)=>{let key=localPath(url,name);if(!assetMap.has(key)){const game=name.split('/')[0];key=localPath(url,game+'/index.html');}if(!assetMap.has(key))return all;used.add(assetMap.get(key));return quote+base+assetMap.get(key)+quote;});inputAssets.set(name,used);return {contents:source,loader:'js'};});}};
const options={absWorkingDir:repo,outdir:out,bundle:true,write:true,minify:true,charset:'utf8',legalComments:'none',target:'es2020',entryNames:'built/[name]-[hash]',chunkNames:'built/chunk-[hash]',assetNames:'assets/[name]-[hash]',loader:{'.png':'file','.jpg':'file','.jpeg':'file','.svg':'file','.woff2':'file','.ttf':'file','.wav':'file'},metafile:true,plugins:[plugin]};
const entries=new Map(),metas=[];
if(modules.size||css.size){const r=await esbuild.build({...options,entryPoints:[...modules,...css],format:'esm',splitting:true});metas.push(r.metafile);for(const [file,m]of Object.entries(r.metafile.outputs))if(m.entryPoint)entries.set(m.entryPoint,slash(relative(out,resolve(repo,file))));}
for(const name of classic){const r=await esbuild.build({...options,entryPoints:[name],format:'iife'});metas.push(r.metafile);for(const [file,m]of Object.entries(r.metafile.outputs))if(m.entryPoint)entries.set(m.entryPoint,slash(relative(out,resolve(repo,file))));}
for(const [page,source]of html){let text=source.replace(/<(script|link)\b[^>]*>/gi,tag=>tag.replace(/\b(src|href)=(["'])([^"']+)\2/, (all,key,q,url)=>{const name=localPath(url,page),built=entries.get(name);return `${key}=${q}${built?base+built:assetUrl(url,page)}${q}`;}));
 text=text.replace(/\b(src|href|poster)=(["'])([^"']+)\2/g,(all,key,q,url)=>`${key}=${q}${assetUrl(url,page)}${q}`);
 if(!text.includes('http-equiv="Cache-Control"'))text=text.replace('<head>','<head><meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">');html.set(page,text);}
// Inline page programs and styles are packaged as hashed files too.
const inlineMetadata=[];
for(const [page,original]of html){let text=original;
 for(const match of [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]){const content=match[1].replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/g,(all,q,url)=>`url("${assetUrl(url.trim(),page)}")`),file=`built/inline-style-${hash(content)}.css`;await mkdir(resolve(out,'built'),{recursive:true});await writeFile(resolve(out,file),content);const imports=[...content.matchAll(/url\(\s*["']([^"']+)["']\s*\)/g)].map(m=>m[1]).filter(url=>url.startsWith(base)).map(url=>({path:resolve(out,url.slice(base.length)),kind:'url-token'}));inlineMetadata.push([file,{imports,inputs:{}}]);text=text.replace(match[0],`<link rel="stylesheet" href="${base+file}">`);}
 for(const match of [...text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]){if(/\bsrc\s*=/.test(match[1])||!match[2].trim())continue;if(match[2].includes('googletagmanager.com/gtm.js')&&match[2].includes('gtm.start'))continue;const type=match[1].match(/\btype=["']([^"']+)["']/i)?.[1];if(type&&!/^(?:module|(?:text|application)\/(?:java|ecma)script)$/i.test(type))continue;const module=/type=["']module/.test(match[1]);if(module){const definition=inlineDefinitions.get(page).find(d=>d.tag===match[0]),file=entries.get(definition.name);if(!file)throw Error('Missing shared inline entry '+page);text=text.replace(match[0],`<script${match[1]} src="${base+file}"></script>`);continue;}const sourcefile=page.replace(/[^/]+$/,'')+'inline-page.js',r=await esbuild.build({...options,entryNames:'built/inline-[hash]',stdin:{contents:match[2],resolveDir:dirname(resolve(repo,page)),sourcefile,loader:'js'},format:module?'esm':'iife',splitting:false});metas.push(r.metafile);const file=Object.entries(r.metafile.outputs).find(([p,m])=>m.entryPoint&&p.endsWith('.js'))?.[0];if(!file)throw Error('Missing inline bundle '+page);text=text.replace(match[0],`<script${match[1]} src="${base+slash(relative(out,resolve(repo,file)))}"></script>`);}
 html.set(page,text);
}
for(const name of tracked.filter(n=>n.endsWith('.webmanifest'))){const m=JSON.parse(await readFile(resolve(repo,name),'utf8'));for(const icon of m.icons??[])icon.src=assetUrl(icon.src,name);await mkdir(dirname(resolve(out,name)),{recursive:true});await writeFile(resolve(out,name),JSON.stringify(m));}
const outputs=new Map(inlineMetadata);for(const meta of metas)for(const [file,m]of Object.entries(meta.outputs))outputs.set(slash(relative(out,resolve(repo,file))),m);
async function allFiles(dir){const list=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())list.push(...await allFiles(p));else list.push(p);}return list;}
function eagerImports(name,seen=new Set()){
 for(const item of outputs.get(name)?.imports??[]){
  if(item.external||item.kind!=='import-statement')continue;
  const absolute=slash(relative(out,resolve(repo,item.path))),joined=posix.normalize(posix.join(posix.dirname(name),item.path)),path=outputs.has(absolute)?absolute:joined;
  if(!outputs.has(path)||!path.endsWith('.js')||seen.has(path))continue;seen.add(path);eagerImports(path,seen);
 }return seen;
}
for(const [page,text]of html){const imports=new Set();for(const tag of text.matchAll(/<script\b[^>]*type=["']module["'][^>]*>/gi)){const src=tag[0].match(/\bsrc=["']([^"']+)["']/)?.[1];if(src?.startsWith(base))for(const path of eagerImports(src.slice(base.length)))imports.add(path);}if(imports.size)html.set(page,text.replace('</head>',[...imports].map(path=>`<link rel="modulepreload" href="${base+path}">`).join('')+'\n</head>'));}
const digest=createHash('sha256');for(const [p,text]of [...html].sort())digest.update(p+text);for(const file of (await allFiles(out)).sort())digest.update(await readFile(file));const version=digest.digest('hex').slice(0,16),builtAt=Date.now(),workers={};
function dependencies(seed){const seen=new Set();function visit(name){if(seen.has(name))return;seen.add(name);const m=outputs.get(name);if(m){for(const item of m.imports??[]){const p=slash(relative(out,resolve(repo,item.path)));if(outputs.has(p)||p.startsWith('assets/'))visit(p);else{const alt=posix.normalize(posix.join(posix.dirname(name),item.path));if(outputs.has(alt))visit(alt);}}if(m.cssBundle)visit(slash(relative(out,resolve(repo,m.cssBundle))));for(const input of Object.keys(m.inputs??{}))for(const asset of inputAssets.get(input)??[])seen.add(asset);}}for(const s of seed)visit(s);return seen;}
for(const [page,text]of html){const route=page==='index.html'?'./':posix.dirname(page)+'/',seed=[...text.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)].map(m=>m[1]).filter(v=>v.startsWith(base)).map(v=>v.slice(base.length)).filter(v=>outputs.has(v)||v.startsWith('assets/')),needed=dependencies(seed);
 for(const [original,file]of assetMap)if(!/\.(?:ttf|woff2?)$/i.test(original)&&(original.startsWith(route==='./'?'grid-rush/assets/icons/':route+'assets/')||original.startsWith('grid-rush/assets/icons/')))needed.add(file);
 // Load complete Hong Kong typefaces by needed Unicode partition; used fonts are runtime-cached.
 if(route==='hong-kong-millionaire/')for(const file of needed)if(/\.(?:woff2?|ttf)$/i.test(file))needed.delete(file);
 // Collection art is fetched on view and runtime-cached, rather than preloaded behind lazy images.
 if(route==='hong-kong-millionaire/')for(const [original,file]of assetMap)if(/^hong-kong-millionaire\/assets\/(?:card-|collection-|legend-atlas-).*\.(?:webp|svg)$/.test(original))needed.delete(file);
 const htmlUrls=[base+route.replace('./',''),base+page],urls=[...new Set([...htmlUrls,...needed].map(x=>x.startsWith(base)?x:base+x))];
 const sw=serviceWorkerSource({version,route,urls,home:base+page});
 const file=route.replace('./','')+'sw-'+hash(sw)+'.js';workers[route]=file;await mkdir(dirname(resolve(out,file)),{recursive:true});await writeFile(resolve(out,file),sw);await writeFile(resolve(out,route.replace('./','')+'sw.js'),`// Upgrade bridge for previously installed service workers. Application assets use content hashes.\nimportScripts('./${posix.basename(file)}');self.addEventListener('install',()=>self.skipWaiting());`);
 const config={version,builtAt,base,route,worker:file};const final=text.replace('<head>',`<head><script>window.PLAYGROUND_RELEASE=${JSON.stringify(config)};</script>`);await mkdir(dirname(resolve(out,page)),{recursive:true});await writeFile(resolve(out,page),final);}
for(const name of tracked.filter(name=>name==='focus-cells/assets/fonts/Nunito-LICENSE.txt'||/^grid-rush\/assets\/fonts\/.*-OFL\.txt$/.test(name)||/^hong-kong-millionaire\/assets\/fonts\/chiron-(?:hei|sung)-hk\/[^/]+-OFL\.txt$/.test(name)))await copyFile(resolve(repo,name),resolve(out,'assets',posix.basename(name)));
// Apache/cPanel uses .htaccess; _headers remains available for other hosts.
await copyFile(resolve(repo,'.htaccess'),resolve(out,'.htaccess'));
await writeDiscovery(out);
await writeFile(resolve(out,'release.json'),JSON.stringify({version,builtAt,workers}));const noCacheRoutes=new Set([base,base+'release.json',base+'sitemap.xml',base+'llms.txt',...pages.flatMap(p=>[base+p,p==='index.html'?base:base+posix.dirname(p)+'/']),...Object.keys(workers).map(route=>base+route.replace('./','')+'sw.js')]);
await writeFile(resolve(out,'_headers'),[...noCacheRoutes].map(url=>url+'\n  Cache-Control: no-cache, no-store, must-revalidate\n').join('')+base+'assets/*\n  Cache-Control: public, max-age=31536000, immutable\n'+base+'built/*\n  Cache-Control: public, max-age=31536000, immutable\n');
await writeFile(resolve(out,'build-manifest.json'),JSON.stringify({version,builtAt,assets:Object.fromEntries(assetMap),entries:Object.fromEntries(entries)},null,2));
// Build machines can have umask 077. rsync -a and ZIP extraction preserve these
// modes, so publish explicit web-readable permissions after every output exists.
async function publishPermissions(dir){
 await chmod(dir,0o755);
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const file=resolve(dir,entry.name);
  if(entry.isDirectory())await publishPermissions(file);else await chmod(file,0o644);
 }
}
await publishPermissions(out);
console.log(`Built ${pages.length} pages; release ${version}; all JS, CSS, images and fonts have content hashes; directories 755, files 644.`);
