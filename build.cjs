const fs=require('node:fs'),esbuild=require('esbuild');
const read=f=>fs.readFileSync(f,'utf8');
let bundle=esbuild.buildSync({entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',target:'es2021',minify:true,legalComments:'inline'}).outputFiles[0].text
let css=(read('src/style.css')+'\n'+read('src/polish.css').replace(/^\uFEFF/,'')).replace(/url\((\w+)\.ttf\)/g,(_,name)=>'url(data:font/ttf;base64,'+fs.readFileSync('assets/'+name+'.ttf').toString('base64')+')');
let doc=read('src/base.html').replace('/*STYLES*/',()=>css).replace('/*APPLICATION*/',()=>bundle.replace(/<\/script/gi,'<\\/script'));
doc=doc.replace('<!--licenses-->',()=>'<template id="licenses">'+['node_modules/three/LICENSE','assets/OFL-Manrope.txt','assets/OFL-Barlow.txt'].map(read).join('\n').replaceAll('<','&lt;')+'</template>');
fs.writeFileSync('index.html',doc);
