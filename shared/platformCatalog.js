export const integrations=[
 {id:'google',name:'Google Workspace',description:'Account and calendar connector preparation',scopes:['identity','calendar.read'],prefix:'GOOGLE'},
 {id:'microsoft',name:'Microsoft 365',description:'Microsoft account and calendar connector preparation',scopes:['identity','calendar.read'],prefix:'MICROSOFT'},
 {id:'github',name:'GitHub',description:'Repository metadata connector preparation',scopes:['identity','repositories.read'],prefix:'GITHUB'},
 {id:'drive',name:'Google Drive',description:'Selected file connector preparation',scopes:['files.read'],prefix:'DRIVE'},
 {id:'outlook',name:'Outlook Calendar',description:'Selected calendar connector preparation',scopes:['calendar.read'],prefix:'OUTLOOK'},
 {id:'developer',name:'Developer API',description:'A restricted read-only API credential for your own connector status',scopes:['platform.status'],prefix:'DEVELOPER'}
];
export const languages=[['en','English'],['ur','Urdu'],['roman','Roman Urdu']];
export const currencies=['PKR','USD','EUR','GBP'];
export const topics=['security','platform','organization','reminder','billing'];
export const channels=['in-app','email','push','sms','whatsapp'];
export const tzs=['Asia/Karachi','UTC','Asia/Dubai','Asia/Kolkata','Europe/London','America/New_York','America/Los_Angeles'];
export const roles=['student','company','university'];
export const defaultPreferences=()=>({language:'en',timezone:'Asia/Karachi',currency:'PKR',fontScale:'normal',highContrast:false,reducedMotion:false,lowBandwidth:false,notifications:{security:true,platform:true,organization:true,reminder:true,billing:true},channels:['in-app'],quiet:false,digest:'off',offlineEnabled:false});
export const labels={
 en:{platform:'Platform hub',integrations:'Integrations',security:'Security',billing:'Sandbox billing',enterprise:'Enterprise',alerts:'Notifications',accessibility:'Accessibility',mobile:'Mobile & offline',data:'Data & recovery',performance:'System health',launch:'Launch readiness',workspace:'Workspace',overview:'Overview',intelligence:'AI Intelligence',profile:'Profile settings',save:'Save settings',refresh:'Refresh',title:'Your platform. Your control.',subtitle:'Connect your workspace, manage trust, and prepare for launch.'},
 roman:{platform:'Platform hub',integrations:'Connections',security:'Account ki security',billing:'Sandbox billing',enterprise:'Organization',alerts:'Notifications',accessibility:'Zaban aur accessibility',mobile:'Mobile aur offline',data:'Data aur recovery',performance:'System health',launch:'Launch ki tayari',workspace:'Workspace',overview:'Overview',intelligence:'AI Intelligence',profile:'Profile settings',save:'Settings save karein',refresh:'Refresh karein',title:'Aap ka platform, aap ka control.',subtitle:'Workspace connect karein, security manage karein aur launch ke liye tayar ho jayein.'},
 ur:{platform:'پلیٹ فارم',integrations:'انٹیگریشنز',security:'اکاؤنٹ کی حفاظت',billing:'آزمائشی بلنگ',enterprise:'ادارہ',alerts:'اطلاعات',accessibility:'زبان اور رسائی',mobile:'موبائل اور آف لائن',data:'ڈیٹا اور بحالی',performance:'سسٹم کی صحت',launch:'اجرا کی تیاری',workspace:'ورک اسپیس',overview:'جائزہ',intelligence:'مصنوعی ذہانت',profile:'پروفائل کی ترتیبات',save:'ترتیبات محفوظ کریں',refresh:'تازہ کریں',title:'آپ کا پلیٹ فارم، آپ کا اختیار۔',subtitle:'اپنی ورک اسپیس، اکاؤنٹ کی حفاظت اور اجرا کی تیاری کا انتظام کریں۔'}
};
