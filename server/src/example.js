export const sample = {
  title: 'Workspace setup',
  slug: 'workspace',
  journeys: [
    {name: 'Create workspace', path: ['home', 'new', 'editor', 'review', 'live']},
    {name: 'Edit workspace', path: ['home', 'overview', 'editor', 'review', 'live']},
    {name: 'Use a template', path: ['home', 'templates', 'editor', 'review', 'live']}
  ],
  screens: [
    {id:'home', title:'Workspaces', states:['Default','Empty','Loading','Error'], note:'Choose a workspace or start from scratch.',
      sketch:{frame:'sidebar',blocks:[{kind:'heading',label:'Workspaces'},{kind:'button',label:'New workspace'},{kind:'cards',count:6}],states:{Empty:[{kind:'heading',label:'Workspaces'},{kind:'empty',label:'No workspaces yet'},{kind:'button',label:'New workspace'}]}}},
    {id:'new', title:'New workspace', states:['Default','Invalid name'], expected:['Default','Invalid name','Name taken'],note:'Choose a name and a starting point.',
      sketch:{frame:'centered',blocks:[{kind:'heading',label:'New workspace'},{kind:'field'},{kind:'cards',count:3},{kind:'button',label:'Create workspace'}]}},
    {id:'overview', title:'Overview', states:['Default','Read only','Loading'],note:'Check access before editing.',
      sketch:{frame:'sidebar',blocks:[{kind:'heading',label:'Marketing site'},{kind:'button',label:'Edit workspace'},{kind:'stats',count:3},{kind:'list',count:4}]}},
    {id:'templates', title:'Templates', states:['Default','Empty','Loading'],expected:['Default','Empty','Loading','Error'], note:'Browse the workspace library.',
      sketch:{frame:'sidebar',blocks:[{kind:'heading',label:'Templates'},{kind:'field'},{kind:'cards',count:8}]}},
    {id:'editor', title:'Workspace editor', states:['Default','Unsaved changes','Save failed'],expected:['Default','Unsaved changes','Save failed','Retrying'],note:'Keep the draft available when saving fails.',
      sketch:{frame:'plain',blocks:[{kind:'editor',label:'Ship pages faster'}]}},
    {id:'review', title:'Review changes', states:['Default','No changes'],note:'Check changes and confirm publication.',
      sketch:{frame:'sidebar',blocks:[{kind:'heading',label:'Review changes'},{kind:'button',label:'Publish'},{kind:'table',count:4}]}},
    {id:'live', title:'Published', states:['Success'],note:'Share the link with your team.',
      sketch:{frame:'sidebar',blocks:[{kind:'banner',tone:'success',label:'Workspace published'},{kind:'field'},{kind:'button',label:'Copy link'}]}}
  ],
  pins:[
    {id:'R-01',screen:'editor',state:'Save failed',text:'Keep the draft visible and offer a retry without leaving the editor.',status:'open'},
    {id:'R-02',screen:'new',state:'Invalid name',text:'Explain which characters are allowed next to the field.',status:'open'},
    {id:'R-03',screen:'review',state:'No changes',text:'Show why publishing is unavailable when nothing has changed.',status:'in_review'}
  ]
}
