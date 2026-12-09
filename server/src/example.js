export const sample = {
  title: 'Workspace setup',
  slug: 'workspace',
  journeys: [
    {name: 'Create workspace', path: ['home', 'new', 'editor', 'review', 'live']},
    {name: 'Edit workspace', path: ['home', 'overview', 'editor', 'review', 'live']},
    {name: 'Use a template', path: ['home', 'templates', 'editor', 'review', 'live']}
  ],
  screens: [
    {id:'home', title:'Workspaces', states:['Default','Empty','Loading','Error'], note:'Choose a workspace or start from scratch.'},
    {id:'new', title:'New workspace', states:['Default','Invalid name'], expected:['Default','Invalid name','Name taken'],note:'Choose a name and a starting point.'},
    {id:'overview', title:'Overview', states:['Default','Read only','Loading'],note:'Check access before editing.'},
    {id:'templates', title:'Templates', states:['Default','Empty','Loading'],expected:['Default','Empty','Loading','Error'], note:'Browse the workspace library.'},
    {id:'editor', title:'Workspace editor', states:['Default','Unsaved changes','Save failed'],expected:['Default','Unsaved changes','Save failed','Retrying'],note:'Keep the draft available when saving fails.'},
    {id:'review', title:'Review changes', states:['Default','No changes'],note:'Check changes and confirm publication.'},
    {id:'live', title:'Published', states:['Success'],note:'Share the link with your team.'}
  ],
  pins:[
    {id:'R-01',screen:'editor',state:'Save failed',text:'Keep the draft visible and offer a retry without leaving the editor.',status:'open'},
    {id:'R-02',screen:'new',state:'Invalid name',text:'Explain which characters are allowed next to the field.',status:'open'},
    {id:'R-03',screen:'review',state:'No changes',text:'Show why publishing is unavailable when nothing has changed.',status:'in_review'}
  ]
}
