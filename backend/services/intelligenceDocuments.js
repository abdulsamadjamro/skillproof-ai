import {inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import pdfParse from 'pdf-parse';
import JSZip from 'jszip';
import {problem} from './opsService.js';
import {supportedFormats} from '../../shared/intelligenceCatalog.js';
export const digest=s=>createHash('sha256').update(s).digest('hex');
const MAX_TEXT=24000,clean=s=>s.replace(/\u0000/g,'').replace(/\r\n/g,'\n').trim();
const decode=s=>s.replace(/&(?:lt|gt|amp|quot|apos|#\d{1,7}|#x[0-9a-f]{1,6});/gi,m=>{const k=m.slice(1,-1);if(k.startsWith('#')){const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):''}return {lt:'<',gt:'>',amp:'&',quot:'"',apos:"'"}[k.toLowerCase()]||m});
const esc=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
// Bounded ZIP directory inspection. Do not extract to disk or execute embedded objects.
function officeArchive(b){
 try{let e=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(b.readUInt32LE(i)===0x06054b50&&i+22+b.readUInt16LE(i+20)===b.length){e=i;break}if(e<0||b.readUInt16LE(e+4)||b.readUInt16LE(e+6))throw Error();
 const n=b.readUInt16LE(e+10),len=b.readUInt32LE(e+12),start=b.readUInt32LE(e+16);if(!n||n>250||start+len>e)throw Error();let p=start,sum=0;const entries=new Map();
 for(let i=0;i<n;i++){if(p+46>start+len||b.readUInt32LE(p)!==0x02014b50)throw Error();const flag=b.readUInt16LE(p+8),method=b.readUInt16LE(p+10),compressed=b.readUInt32LE(p+20),size=b.readUInt32LE(p+24),nameLen=b.readUInt16LE(p+28),extra=b.readUInt16LE(p+30),comment=b.readUInt16LE(p+32),offset=b.readUInt32LE(p+42);if((flag&1)||![0,8].includes(method)||size>2*1024*1024||(sum+=size)>12*1024*1024||p+46+nameLen+extra+comment>start+len||offset+30>start||b.readUInt32LE(offset)!==0x04034b50)throw Error();
 const name=b.subarray(p+46,p+46+nameLen).toString('utf8');if(entries.has(name)||name.includes('..')||name.startsWith('/')||name.includes('\\'))throw Error();const pos=offset+30+b.readUInt16LE(offset+26)+b.readUInt16LE(offset+28);if(pos+compressed>start)throw Error();entries.set(name,{method,size,data:b.subarray(pos,pos+compressed)});p+=46+nameLen+extra+comment}
 return {names:[...entries.keys()],read(name){const x=entries.get(name);if(!x)return '';const out=x.method===0?x.data:inflateRawSync(x.data,{maxOutputLength:Math.max(1,x.size)});if(out.length!==x.size)throw Error();return out.toString('utf8')}}
 }catch{throw problem('Invalid or oversized Office archive. Export a plain-text copy.')}
}
const xmlRuns=(s,tag)=>[...s.matchAll(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','g'))].map(m=>decode(m[1].replace(/<[^>]+>/g,''))).join(' ');
function officeText(b,format){
 const x=officeArchive(b);
 if(format==='docx'){const xml=x.read('word/document.xml');if(!xml)throw problem('Word document has no readable body.');return [...xml.matchAll(/<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g)].map(m=>xmlRuns(m[0],'w:t')).filter(Boolean).join('\n')}
 if(format==='pptx'){const slides=x.names.filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>parseInt(a.match(/slide(\d+)/)[1])-parseInt(b.match(/slide(\d+)/)[1])).slice(0,20);return slides.map((n,i)=>'Slide '+(i+1)+'\n'+xmlRuns(x.read(n),'a:t')).join('\n\n')}
 const strings=[...x.read('xl/sharedStrings.xml').matchAll(/<si(?:\s[^>]*)?>[\s\S]*?<\/si>/g)].map(m=>xmlRuns(m[0],'t'));
 const sheets=x.names.filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort().slice(0,8);
 return sheets.map((name,i)=>'Sheet '+(i+1)+'\n'+[...x.read(name).matchAll(/<row(?:\s[^>]*)?>[\s\S]*?<\/row>/g)].slice(0,200).map(r=>[...r[0].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)].slice(0,30).map(c=>{const coord=c[1].match(/\br="([^"]+)"/)?.[1]||'';const v=xmlRuns(c[2],'v'),inline=xmlRuns(c[2],'t');return coord+': '+(/\bt="s"/.test(c[1])?strings[+v]||'':inline||v)}).join(' | ')).join('\n')).join('\n\n')
}
export async function extract(file){
 if(!file||file.size>1024*1024)throw problem('Choose a file up to 1 MB.');
 const format=file.originalname.toLowerCase().split('.').at(-1);if(!supportedFormats.includes(format))throw problem('Supported text formats: TXT, MD, CSV, PDF, DOCX, XLSX, PPTX.');
 let s;try{if(format==='pdf'){if(!file.buffer.subarray(0,5).equals(Buffer.from('%PDF-')))throw Error();s=(await pdfParse({data:Uint8Array.from(file.buffer),isEvalSupported:false,disableFontFace:true},{max:15})).text}
 else if(['docx','xlsx','pptx'].includes(format))s=officeText(file.buffer,format);
 else{if(file.buffer.includes(0))throw Error();s=new TextDecoder('utf-8',{fatal:true}).decode(file.buffer)}}catch(e){if(e.status)throw e;throw problem('Unable to extract readable text from this file. Use a text export.')}
 s=clean(s||'');if(s.length<2)throw problem('No readable text found; scanned files need OCR outside this alpha.');
 return {format,title:file.originalname.replace(/[^\p{L}\p{N} ._()-]/gu,'').slice(0,120)||'Document',text:s.slice(0,MAX_TEXT),truncated:s.length>MAX_TEXT||['pdf','xlsx','pptx'].includes(format)}
}
const terms=s=>[...new Set(String(s).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[])].slice(0,80);
export function retrieve(docs,query,limit=8){
 const words=terms(query),out=[];
 for(const d of docs){const text=d.text||'',paragraphs=text.match(/[\s\S]{1,900}/g)||[];for(let i=0;i<paragraphs.length;i++){const raw=paragraphs[i],tokens=new Set(terms(raw));const overlap=words.filter(w=>tokens.has(w)||raw.toLowerCase().includes(w)).length;if(overlap||!words.length)out.push({id:String(d._id)+':'+(i+1),documentId:String(d._id),title:d.title,collection:d.collectionName,excerpt:raw.trim(),score:overlap})}}
 return out.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,limit)
}
function csvRows(body){return body.split(/\r?\n/).filter(Boolean).slice(0,200).map(line=>{const row=[];let s='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){s+='"';i++}else q=!q}else if(c===','&&!q){row.push(s);s=''}else s+=c}row.push(s);return row.slice(0,30)})}
const header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export async function officeExport(artifact,format){
 const z=new JSZip(),rel='http://schemas.openxmlformats.org/package/2006/relationships',docRel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',types='http://schemas.openxmlformats.org/package/2006/content-types';const word='http://schemas.openxmlformats.org/wordprocessingml/2006/main',sheet='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 if(format==='docx'){z.file('[Content_Types].xml',header+'<Types xmlns="'+types+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');z.file('_rels/.rels',header+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+docRel+'/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml',header+'<w:document xmlns:w="'+word+'"><w:body>'+[artifact.title,...artifact.body.split('\n')].map(s=>'<w:p><w:r><w:t xml:space="preserve">'+esc(s)+'</w:t></w:r></w:p>').join('')+'<w:sectPr/></w:body></w:document>')}
 else if(format==='xlsx'){if(artifact.kind!=='spreadsheet')throw problem('Excel export is available for spreadsheet artifacts only.');const rows=csvRows(artifact.body);z.file('[Content_Types].xml',header+'<Types xmlns="'+types+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>');z.file('_rels/.rels',header+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+docRel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');z.file('xl/workbook.xml',header+'<workbook xmlns="'+sheet+'" xmlns:r="'+docRel+'"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>');z.file('xl/_rels/workbook.xml.rels',header+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+docRel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>');z.file('xl/worksheets/sheet1.xml',header+'<worksheet xmlns="'+sheet+'"><sheetData>'+rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((s,j)=>'<c r="'+(j<26?String.fromCharCode(65+j):'A'+String.fromCharCode(65+j-26))+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+esc(s)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')}
 else throw problem('Unsupported Office export.');
 return z.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
}
