import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {sample} from './src/example.js'
import {validate} from './src/core.js'
const style=read('src/style.css','utf8')
const icon=read('src/mark.svg','utf8').replace('fill="#181818"','fill="currentColor"')
const result=await build({entryPoints:['src/ui.js'],bundle:true,format:'iife',target:'es2022',minify:true,write:false,legalComments:'inline'})
const script=result.outputFiles[0].text.replaceAll('</script','<\\/script')
const doc=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Auis Design · Product maps</title><style>${style}</style></head>
<body><header><div class="brand">${icon} Auis Design</div><nav id="tabs" aria-label="Views"></nav><div id="actions"></div></header>
<main id="root"></main><div id="toast" role="status" aria-live="polite"></div>
<input type="file" hidden id="file" accept=".auis,.json,application/json">
<dialog id="dialog"></dialog><script>${script}</script></body></html>`
write('public/board.html',doc)
write('public/index.html',doc)
write('public/workspace.auis',JSON.stringify(validate(sample),null,2))
write('public/mark.svg',read('src/mark.svg'))
await build({entryPoints:['src/demo.js'],bundle:true,format:'iife',target:'es2022',minify:true,outfile:'public/demo.js',legalComments:'inline'})
await import('./src/pages.js')
