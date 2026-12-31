export const agentCatalog=[
 {id:'career',name:'Career coach',description:'Plan a practical next step using your chosen skills and goals.',instruction:'Give explainable career options, distinguish self-reported from verified skills, and avoid guarantees.'},
 {id:'learning',name:'Learning coach',description:'Break a learning goal into achievable practice tasks.',instruction:'Teach through examples, practice tasks and review prompts. Do not invent credentials.'},
 {id:'research',name:'Research assistant',description:'Organize selected source material and identify unanswered questions.',instruction:'Use only provided text, flag missing evidence and do not invent sources or claim web research.'},
 {id:'recruitment',name:'Recruitment assistant',description:'Draft fair job descriptions and structured interview questions.',instruction:'Draft role-related criteria only; never score or rank individuals, infer sensitive traits, or make hiring decisions.'},
 {id:'project',name:'Project planner',description:'Break project milestones into manageable tasks.',instruction:'Prepare a scoped plan with checkpoints, dependencies and review steps; no external execution.'},
 {id:'interview',name:'Interview coach',description:'Practice responses and prepare follow-up questions.',instruction:'Give provisional practice feedback, not official certification or a hiring decision.'},
 {id:'business',name:'Business analyst',description:'Structure a business problem and compare options.',instruction:'State assumptions, compare options and distinguish evidence from estimates; do not invent financial data.'}
];
export const studioCatalog=[
 ['resume','Resume / CV'],['cover-letter','Cover letter'],['email','Professional email'],['report','Report'],['proposal','Business proposal'],['presentation','Presentation outline'],['spreadsheet','Spreadsheet table (CSV)'],['social','Social post'],['custom','Custom document']
].map(([id,name])=>({id,name}));
export const workflowTemplates=[
 {name:'Weekly learning review',description:'Summarize progress, review the plan and draft next steps.',steps:[{kind:'ai',title:'Summarize progress',input:'Summarize the learning progress I explicitly provide.',agent:'learning'},{kind:'manual',title:'Review the summary',input:'Confirm that the summary is accurate.'},{kind:'ai',title:'Plan next week',input:'Create a concise next-week learning plan.',agent:'learning'}]},
 {name:'Project planning',description:'Create a plan, check readiness and record a private next step.',steps:[{kind:'ai',title:'Prepare project plan',input:'Draft milestones and identify blockers.',agent:'project'},{kind:'manual',title:'Approve plan',input:'Review scope before continuing.'},{kind:'note',title:'Record a next step',input:'Review the approved plan and select a task.'}]},
 {name:'Career preparation',description:'Draft interview preparation using a selected goal.',steps:[{kind:'ai',title:'Prepare interview questions',input:'Draft practice questions based on the task context.',agent:'interview'},{kind:'condition',title:'Check for practice questions',keyword:'?',input:'Skip the following step if no question mark appears.'},{kind:'note',title:'Private reminder',input:'Practice the selected questions.'}]}
];
export const supportedFormats=['txt','md','csv','pdf','docx','xlsx','pptx'];
export const routeShortcuts=[['learning','Learning academy'],['career','Career workspace'],['passport','Skill Passport'],['assessments','Assessments'],['connect-calendar','Calendar'],['connect-support','Support'],['intelligence','AI Intelligence']];
