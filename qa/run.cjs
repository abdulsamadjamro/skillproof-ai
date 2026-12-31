const {spawnSync}=require('node:child_process');
const {mkdirSync}=require('node:fs');
const {join,resolve}=require('node:path');
const root=resolve(__dirname,'..');
mkdirSync(join(__dirname,'bundles'),{recursive:true});
for(const [name,entry] of [['real','src/main.jsx'],['demo','src/demo-main.jsx']]){
 const executable=process.platform==='win32'?'esbuild.cmd':'esbuild';
 const p=spawnSync(join(root,'node_modules','.bin',executable),[entry,'--bundle','--platform=browser','--format=iife','--define:import.meta.env.DEV=false','--define:import.meta.env.VITE_API_URL="http://localhost:5000/api"','--loader:.css=empty','--outfile='+join(__dirname,'bundles',name+'.js')],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
 if(p.status!==0)process.exit(p.status||1);
}
const result=spawnSync(process.execPath,['frontend-test.cjs'],{cwd:__dirname,stdio:'inherit'});
process.exit(result.status||0);
