export const positive = [
  {description:'Compare three paths in Golden Eye',prompt:'Open the sample workspace in Golden Eye and show the three journeys together.',tools_triggered:'render_ux_map',expected_behavior:'Open the example graph with seven screens and three journeys. The editor is shared across all three.'},
  {description:'Find shared screens',prompt:'Which screens do all three journeys in the Auis workspace example share?',tools_triggered:'analyse_ux_flow',expected_behavior:'Return home, editor, review and live. No screen is outside all paths and no journey revisits a screen.'},
  {description:'Inspect coverage in State Map',prompt:'Check the sample workspace against its declared requirements and open State Map.',tools_triggered:'analyse_state_coverage, render_ux_map',expected_behavior:'Report 8 of 11 required states present. Identify Name taken, Error and Retrying as missing. Leave four screens unassessed.'},
  {description:'Isolate a screen',prompt:'In the Auis example, check only the editor against its required states. Which state is missing?',tools_triggered:'analyse_state_coverage',expected_behavior:'Return 3 of 4 for editor. Only Retrying is missing.'},
  {description:'Draft a handoff in Review Bridge',prompt:'Open Review Bridge for the sample workspace and prepare a draft for R-01 only. Do not post anything.',tools_triggered:'render_ux_map, prepare_review',expected_behavior:'Show R-01 for Save failed on editor. The draft excludes R-02 and R-03. No comment is sent and no status changes.'}
]
export const negative=[
  {description:'No project map was provided. Ask for a sanitised map or permission to use the demo. Do not substitute sample data.',prompt:'Find shared screens in my current project. I have not attached its map and I do not want the demo.'},
  {description:'The screen is absent. Report the missing ID and ask for a valid screen. Never invent coverage.',prompt:'Check state coverage for screen checkout in the sample Auis workspace.'},
  {description:'R-03 is already in review. Decline to prepare another handoff, leave the status untouched and suggest selecting an open pin.',prompt:'Prepare a second handoff for R-03 in the Auis workspace example.'}
]
export const rejected=[
  ['analyse_ux_flow',{}],['analyse_state_coverage',{example:true,screenId:'checkout'}],['prepare_review',{example:true,pinIds:['R-03']}]
]
export const calls=[
  [['render_ux_map',{view:'golden'}]],
  [['analyse_ux_flow',{}]],
  [['analyse_state_coverage',{}],['render_ux_map',{view:'states'}]],
  [['analyse_state_coverage',{screenId:'editor'}]],
  [['render_ux_map',{view:'review'}],['prepare_review',{pinIds:['R-01']}]]
]
