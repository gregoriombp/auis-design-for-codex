import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {sample} from './src/example.js'
import {validate} from './src/core.js'
const style=read('src/style.css','utf8')
const mark=read('src/mark.svg','utf8').replace('fill="#181818"','fill="currentColor"')
const fonts=JSON.stringify(Object.fromEntries([['Geist','geist'],['Geist Mono','geist-mono']].map(([name,file])=>[name,read(`src/fonts/${file}.woff2`).toString('base64')])))
const result=await build({entryPoints:['src/ui.js'],bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline'})
const script=result.outputFiles[0].text.replaceAll('</script','<\\/script')
const doc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Compare product journeys, check screen states and prepare review feedback. The canvas behind the Auis Design plugin for Codex."><title>Auis Design · Product maps</title><link rel="icon" href="data:image/svg+xml;base64,${Buffer.from(read('src/mark.svg')).toString('base64')}"><style>${style}</style></head>
<body><!-- Geist and Geist Mono: Copyright 2024 The Geist Project Authors, SIL Open Font License 1.1. Icons: Material Symbols, Apache License 2.0. -->
<header><div class="brand"><a href="https://www.auis.design/" target="_blank" rel="noreferrer" data-act="site" title="Open auis.design" aria-label="Auis Design website">${mark.replace('role="img" aria-label="Auis Design"','aria-hidden="true"')}</a><div id="heading"></div></div><nav id="tabs" aria-label="Views"></nav><div id="actions"></div></header>
<main id="area"><div id="content"></div><aside id="inspector" aria-label="Screen details"></aside><div class="links"><a href="https://www.auis.design/">auis.design</a><a href="/demo">MCP demo</a><a href="/support">Help</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></main>
<div id="toast" role="status" aria-live="polite"></div><input type="file" hidden id="file" accept=".auis,.json,application/json"><dialog id="dialog"></dialog>
<script type="application/json" id="fonts">${fonts}</script><script>${script}</script></body></html>`
write('public/board.html',doc)
write('public/index.html',doc)
write('public/workspace.auis',JSON.stringify(validate(sample),null,2))
write('public/mark.svg',read('src/mark.svg'))
await build({entryPoints:['src/demo.js'],bundle:true,format:'iife',target:'es2022',minify:true,outfile:'public/demo.js',legalComments:'inline'})
await import('./src/pages.js')
