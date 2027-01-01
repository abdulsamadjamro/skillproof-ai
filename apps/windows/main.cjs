const {app,BrowserWindow,shell,session}=require('electron');
const path=require('node:path');
const HOME='https://skillproof-ai-taupe.vercel.app/';
const ORIGIN=new URL(HOME).origin;
const localOffline=require('node:url').pathToFileURL(path.join(__dirname,'offline.html')).href;
app.setName('SkillProof AI');
app.setAppUserModelId('com.samadaisolutions.skillproofai');
function sameOrigin(url){try{return new URL(url).origin===ORIGIN}catch{return false}}
function external(url){try{if(['https:','mailto:'].includes(new URL(url).protocol)) shell.openExternal(url).catch(()=>{})}catch{}}
function create(){
 const win=new BrowserWindow({width:1360,height:860,minWidth:400,minHeight:550,title:'SkillProof AI',backgroundColor:'#edf4ff',autoHideMenuBar:true,show:false,
 webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,allowRunningInsecureContent:false}});
 win.once('ready-to-show',()=>win.show());
 win.webContents.setWindowOpenHandler(({url})=>{if(sameOrigin(url))win.loadURL(url).catch(()=>{});else external(url);return {action:'deny'};});
 win.webContents.on('will-navigate',(event,url)=>{if(!sameOrigin(url)&&url!==localOffline){event.preventDefault();external(url);}});
 win.webContents.on('will-redirect',(event,url)=>{if(!sameOrigin(url)){event.preventDefault();external(url);}});
 let showingOffline=false;
 win.webContents.on('did-fail-load',(_e,code,_description,url,main)=>{if(main&&code!==-3&&!showingOffline&&url!==localOffline){showingOffline=true;win.loadFile('offline.html').catch(()=>{});}});
 win.webContents.on('did-start-navigation',(_e,url,_inPlace,main)=>{if(main&&sameOrigin(url))showingOffline=false;});
 win.loadURL(HOME).catch(()=>{});
}
app.whenReady().then(()=>{
 session.defaultSession.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
 session.defaultSession.setPermissionCheckHandler(()=>false);
 create();app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)create()});
});
app.on('window-all-closed',()=>app.quit());
