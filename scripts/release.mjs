import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {positive,negative} from '../server/src/cases.js'
import {version} from '../server/src/version.js'
const site='https://www.auis.design/'
const base='https://auis-design-mcp.vercel.app'
const root=fileURLToPath(new URL('../plugins/auis-design/',import.meta.url))
const load=file=>JSON.parse(read(root+file,'utf8'))
const save=(file,data)=>write(root+file,JSON.stringify(data,null,2)+'\n')
const plugin=load('plugin.json'),codex=load('.codex-plugin/plugin.json')
const meta=plugin.extensions['com.openai']
const ui=meta.interface
const notes='Auis Design 1.4.0 redraws the canvas. Golden Eye cards show a sketch of each screen, a screen opens in place with its states beside it, State Map is a sheet of state previews with missing ones outlined, and Review Bridge opens from the header. A map may carry an optional layout sketch per screen (block types and short labels, no images, markup or links), which the Golden Eye skill sends after asking. Maps made for 1.3.0 still open. Tool names, permissions and read-only behaviour are unchanged. No login or purchases are required.'
for(const m of [plugin,codex]){
  m.version=version
  m.description='Compare UX journeys, find missing screen states and prepare a handoff for selected review comments.'
}
Object.assign(ui,{
  shortDescription:'Map journeys and review UI',
  longDescription:'Compare paths through a product in Golden Eye. Select a shared screen, check its required states in State Map and turn selected open pins into a draft in Review Bridge. Start with the example workspace or supply a sanitised map. The remote tools are read-only and do not fetch project files. In Codex, 31 local workflows can also build pages, document design systems and implement authorised changes. Local project access is required for code changes. Live comments need a running Auis project. Interactive views depend on host support.',
  websiteURL:site,supportURL:base+'/support',privacyPolicyURL:base+'/privacy',termsOfServiceURL:base+'/terms',
  defaultPrompt:[positive[0].prompt,positive[2].prompt,positive[4].prompt]
})
codex.interface=ui
codex.mcpServers='./.mcp.json'
meta.review={commerce:false,prompts:positive.map(p=>p.prompt),test_cases:{positive,negative},demo_recording_url:base+'/walkthrough.mp4'}
meta.publication={countries:[],release_notes:notes,translations:{'pt-BR':{subtitle:'Mapeie jornadas e revise telas',description:'Compare jornadas no Golden Eye, confira quais estados faltam no State Map e prepare um rascunho com os comentários selecionados no Review Bridge. Use o exemplo ou um mapa sem dados privados. As ferramentas remotas são de leitura. No Codex, 31 fluxos locais também ajudam a criar páginas, documentar sistemas de design e implementar alterações autorizadas. Os comentários ao vivo dependem de um projeto Auis em execução. As telas interativas dependem do suporte do aplicativo.'}}}
// Codex 0.170 rejects portal-only extensions. check.py adds them to the directory ZIP.
const server={url:base+'/mcp'}
save('mcp.json',{$schema:'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',mcpServers:{auis:{type:'streamable-http',...server}}})
save('.mcp.json',{mcpServers:{auis:server}})
save('plugin.json',plugin);save('.codex-plugin/plugin.json',codex)
