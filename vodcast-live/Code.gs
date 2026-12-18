/**
 * ACE Vodcast Live Workshop — Google Apps Script JSON API.
 * Install in a NEW school-owned spreadsheet; run setupWorkshop once.
 * Never paste the teacher key or student data into the GitHub repository.
 */
const VERSION = 'live-1.3.4';
const PAGE = 'https://zhwoodward.github.io/Sandbox/vodcast-live/';
const TAB = {sessions:'Live Sessions',students:'Live Students'};
const HEAD = {
 sessions:['Session ID','Join code','Class','Mode','Phase','Slide','Revision','Created','Updated','Create request','Revealed answers','Warm-up game'],
 students:['Student ID','Session ID','Join code','Student name','Goal','Goal category','Selected resource','Help requested','CFU 1','CFU 2','Canva project','Exit result','Reflection','Evidence (private Drive link)','Updated','Private token hash','Revision','State JSON']
};
const STAGES=['script','record','edit','export'], PHASES=['lobby','game','slides','work','exit','closed'], QUIZZES=[2,4], MAX_IMAGE=600000;
const CACHE_TTL=600, MAX_STUDENTS=180;
const prop=()=>PropertiesService.getScriptProperties();
const cache=()=>CacheService.getScriptCache();
const now=()=>Date.now();
const rand=()=> (Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').toLowerCase();
const hash=s=> Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s),Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('');
function equal(a,b){a=String(a||'');b=String(b||'');let d=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return d===0}
function lock_(f){const l=LockService.getScriptLock();l.waitLock(24000);try{return f()}finally{l.releaseLock()}}
function clean_(v,n){return String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n)}
function sheetText_(v){v=String(v??'');return /^[=+\-@']/.test(v)?"'"+v:v}
function plain_(v){return String(v??'').replace(/^'(?=[=+\-@'])/,'')}
function need_(condition,msg){if(!condition)throw new Error(msg)}
function getJ_(k){try{const x=cache().get(k);return x?JSON.parse(x):null}catch{return null}}
function putJ_(k,v){try{const s=JSON.stringify(v);if(s.length<95000)cache().put(k,s,CACHE_TTL)}catch{}}
function drop_(k){try{cache().remove(k)}catch{}}
function tokenOK_(s){return typeof s==='string'&&/^[a-f0-9]{64}$/i.test(s)}
function uuidOK_(s){return typeof s==='string'&&/^[a-zA-Z0-9-]{20,80}$/.test(s)}
function setupWorkshop(){
 return lock_(()=>{
  const ss=SpreadsheetApp.getActiveSpreadsheet();need_(ss,'Open Apps Script from the new Google Sheet.');
  const p=prop(),old=p.getProperty('ACE_LIVE_SHEET_ID');need_(!old||old===ss.getId(),'This script is already linked to a different Sheet.');
  Object.keys(TAB).forEach(k=>{
   let sh=ss.getSheetByName(TAB[k]);if(!sh)sh=ss.insertSheet(TAB[k]);
   const h=HEAD[k];if(sh.getLastRow()>0){const found=sh.getRange(1,1,1,h.length).getValues()[0];need_(h.every((v,i)=>found[i]===v||(k==='sessions'&&i>=10&&found[i]==='')),'Existing tab has a different layout: '+TAB[k]);if(k==='sessions')for(let i=10;i<h.length;i++)if(found[i]==='')sh.getRange(1,i+1).setValue(h[i])}
   else{sh.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold');sh.setFrozenRows(1);sh.getRange(1,1,sh.getMaxRows(),h.length).setNumberFormat('@')}
  });
  p.setProperty('ACE_LIVE_SHEET_ID',ss.getId());
  if(!p.getProperty('ACE_LIVE_TEACHER_KEY'))p.setProperty('ACE_LIVE_TEACHER_KEY',rand());
  if(!p.getProperty('ACE_LIVE_EVIDENCE_FOLDER')){const f=DriveApp.createFolder('ACE Vodcast Live — Private Evidence');p.setProperty('ACE_LIVE_EVIDENCE_FOLDER',f.getId())}
  SpreadsheetApp.flush();
  console.log('Ready. Open Project Settings → Script properties → ACE_LIVE_TEACHER_KEY. Keep the Sheet and evidence folder Restricted.');
  return true
 })
}
function sheet_(kind){const id=prop().getProperty('ACE_LIVE_SHEET_ID');need_(id,'Run setupWorkshop in the Apps Script editor first.');const sh=SpreadsheetApp.openById(id).getSheetByName(TAB[kind]);need_(sh,'Missing tracker tab. Run setupWorkshop.');return sh}
function rows_(kind){const sh=sheet_(kind),n=sh.getLastRow()-1;return n>0?sh.getRange(2,1,n,HEAD[kind].length).getValues():[]}
function findRow_(kind,col,value){const sh=sheet_(kind),n=sh.getLastRow()-1;if(n<1)return 0;const hit=sh.getRange(2,col,n,1).createTextFinder(String(value)).matchEntireCell(true).findNext();return hit?hit.getRow():0}
function readRow_(kind,row){return sheet_(kind).getRange(row,1,1,HEAD[kind].length).getValues()[0]}
function sessionFrom_(r,row){return {id:String(r[0]),code:String(r[1]),className:plain_(r[2]),mode:String(r[3]),phase:String(r[4]),slide:Number(r[5])||0,version:Number(r[6])||0,created:Number(r[7]),updated:Number(r[8]),request:String(r[9]),reveal:revealList_(r[10]),game:gameFrom_(r[11]),row}}
function sessionRow_(s){return [s.id,s.code,sheetText_(s.className),s.mode,s.phase,String(s.slide),String(s.version),String(s.created),String(s.updated),s.request,(s.reveal||[]).map(n=>'Q'+n).join(' '),s.game?'Round '+(s.game.round+1)+' '+s.game.stage:'']}
function revealList_(v){return [...new Set((String(v??'').match(/\d+/g)||[]).map(Number).filter(n=>QUIZZES.includes(n)))].sort()}
function publicSession_(s){const {id,code,className,mode,phase,slide,version,created,updated}=s;return {id,code,className,mode,phase,slide,version,created,updated,reveal:s.reveal||[],game:gamePublic_(s.game)}}
function saveSessionCache_(s){putJ_('sess:'+s.id,s);putJ_('code:'+s.code,s.id)}
function sessionById_(id,fresh=false){need_(uuidOK_(id),'Unknown session.');if(!fresh){const hit=getJ_('sess:'+id);if(hit&&hit.id===id)return hit;return lock_(()=>sessionById_(id,true))}
 const hint=getJ_('sess:'+id);let row=hint?.row||0,r;if(row){r=readRow_('sessions',row);if(String(r[0])!==id)row=0}if(!row){row=findRow_('sessions',1,id);need_(row,'Unknown session.');r=readRow_('sessions',row)}const s=sessionFrom_(r,row);saveSessionCache_(s);return s}
function sessionByCode_(code,underLock=false){code=String(code||'').toUpperCase();need_(/^[A-Z2-9]{4}$/.test(code),'Enter a valid class code.');const id=getJ_('code:'+code);if(id){const s=sessionById_(id,underLock);if(s.code===code)return s}
 const row=findRow_('sessions',2,code);need_(row,'That class code was not found. Check with your teacher.');const s=sessionFrom_(readRow_('sessions',row),row);saveSessionCache_(s);return s}
function makeCode_(){const chars='ABCDEFGHJKMNPQRTUVWXYZ2346789';for(let tries=0;tries<60;tries++){let c='';for(let i=0;i<4;i++)c+=chars[Math.floor(Math.random()*chars.length)];if(!findRow_('sessions',2,c))return c}throw new Error('Could not assign a class code. Try again.')}
function teacherKey_(){const k=prop().getProperty('ACE_LIVE_TEACHER_KEY');need_(k&&k.length>=24,'Run setupWorkshop first.');return k}
function sign_(payload){return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload,teacherKey_())).replace(/=+$/,'')}
function teacherLogin_(key){
 const c=cache(),fail='teacherAttempts';need_(Number(c.get(fail)||0)<12,'Too many attempts. Wait a minute.');
 if(!equal(hash(key),hash(teacherKey_()))){c.put(fail,String(Number(c.get(fail)||0)+1),60);throw new Error('Incorrect teacher key.')}
 c.remove(fail);const payload=(now()+6*3600000)+'.'+rand();return {token:payload+'.'+sign_(payload),version:VERSION}
}
function teacher_(token){need_(typeof token==='string'&&token.length<240,'Teacher sign-in required.');const a=token.split('.');need_(a.length===3&&Number(a[0])>now()&&tokenOK_(a[1])&&equal(a[2],sign_(a[0]+'.'+a[1])),'Teacher sign-in expired.');return true}
function emptyPerson_(name,id){return {id,name,goal:'',goalStage:'',answers:{},resource:null,checks:{},project:'',help:false,report:null,game:{},screen:'lobby',slide:0,started:now(),updated:now(),version:1}}
function studentFrom_(r,row){let state;try{state=JSON.parse(String(r[17]||'{}'))}catch{throw new Error('Student record is damaged. Contact your teacher.')}
 return {row,id:String(r[0]),sessionId:String(r[1]),code:String(r[2]),digest:String(r[15]),person:{...state,id:String(r[0]),name:plain_(r[3]),version:Number(r[16])||1,updated:Number(r[14])||0}}}
function rowStudent_(x){
 const p=x.person,r=p.report||{};return [x.id,x.sessionId,x.code,sheetText_(p.name),sheetText_(p.goal),p.goalStage,p.resource||'',p.help?'Yes':'',p.answers[2]===undefined?'':String.fromCharCode(65+p.answers[2]),p.answers[4]===undefined?'':String.fromCharCode(65+p.answers[4]),sheetText_(p.project),r.outcome||'',sheetText_(r.text||''),r.fileId?'https://drive.google.com/open?id='+r.fileId:'',String(p.updated),x.digest,String(p.version),JSON.stringify(p)]
}
function publicPerson_(p){const {id,name,goal,goalStage,answers,resource,checks,project,help,screen,slide,started,updated,version}=p;const r=p.report;return {id,name,goal,goalStage,answers,resource,checks,project,help,screen,slide,started,updated,version,report:r?{outcome:r.outcome,text:r.text,at:r.at,proof:!!r.fileId,file:r.file||'',reaction:r.reaction||''}:null,survey:p.survey||null,game:p.game||{},sendTo:p.sendTo||null}}
function saveStudentCache_(x){putJ_('student:'+x.digest,x)}
function studentByToken_(sessionId,token,fresh=false){
 need_(uuidOK_(sessionId)&&tokenOK_(token),'Rejoin your class.');const digest=hash(token);const hint=getJ_('student:'+digest);
 if(!fresh){if(hint&&hint.sessionId===sessionId&&equal(hint.digest,digest))return hint;return lock_(()=>studentByToken_(sessionId,token,true))}
 let row=hint?.row||0,r;if(row){r=readRow_('students',row);if(!equal(r[15],digest)||String(r[1])!==sessionId)row=0}
 if(!row){row=findRow_('students',16,digest);need_(row,'Your saved session could not be reopened. Rejoin or use your private resume code.');r=readRow_('students',row)}
 const x=studentFrom_(r,row);need_(x.sessionId===sessionId&&equal(x.digest,digest),'This resume code belongs to a different session.');saveStudentCache_(x);return x
}
function roster_(id,underLock=false){const k='roster:'+id,hit=getJ_(k);if(Array.isArray(hit))return hit;if(!underLock)return lock_(()=>roster_(id,true));const list=rows_('students').map((r,i)=>({r,i})).filter(o=>String(o.r[1])===id).map(o=>{const x=studentFrom_(o.r,o.i+2);saveStudentCache_(x);return publicPerson_(x.person)});putJ_(k,list);return list}
function updateRoster_(x){const k='roster:'+x.sessionId,list=getJ_(k);if(!Array.isArray(list)){drop_(k);return}const current=publicPerson_(x.person),i=list.findIndex(p=>p.id===x.id);if(i<0)list.push(current);else list[i]=current;drop_(k);putJ_(k,list)}
function persistStudent_(x){x.person.updated=now();x.person.version=(Number(x.person.version)||0)+1;sheet_('students').getRange(x.row,1,1,HEAD.students.length).setValues([rowStudent_(x)]);SpreadsheetApp.flush();saveStudentCache_(x);updateRoster_(x)}
function newSession_(req){return lock_(()=>{
 need_(uuidOK_(req.request),'Invalid create request.');const old=rows_('sessions').map((r,i)=>sessionFrom_(r,i+2)).find(s=>s.request===req.request);if(old)return {session:publicSession_(old)};
 const className=clean_(req.className,50);need_(className&&['live','self'].includes(req.mode),'Choose a class and lesson mode.');
 const t=now(),s={id:Utilities.getUuid(),code:makeCode_(),className,mode:req.mode,phase:'lobby',slide:0,version:1,created:t,updated:t,request:req.request,reveal:[],game:null};
 const sh=sheet_('sessions');sh.appendRow(sessionRow_(s));s.row=sh.getLastRow();SpreadsheetApp.flush();saveSessionCache_(s);putJ_('roster:'+s.id,[]);return {session:publicSession_(s)}
})}
function teacherList_(){return {sessions:rows_('sessions').map((r,i)=>sessionFrom_(r,i+2)).filter(s=>s.id).sort((a,b)=>b.updated-a.updated).slice(0,100).map(publicSession_)}}
function setSession_(req){return lock_(()=>{
 const s=sessionById_(req.id,true);need_(Number(req.version)===s.version,'The session changed in another teacher tab. Refresh your session.');
 const phase=req.phase??s.phase,slide=req.slide??s.slide;
 need_(PHASES.includes(phase)&&Number.isInteger(slide)&&slide>=0&&slide<6,'Invalid lesson screen.');
 let game=s.game||null;if(req.game!==undefined){game=req.game===null?null:{round:Number(req.game.round),stage:String(req.game.stage)};need_(!game||(Number.isInteger(game.round)&&game.round>=0&&game.round<GAME.length&&['guess','reveal','final'].includes(game.stage)),'Invalid game step.')}
 const reveal=Array.isArray(req.reveal)?revealList_(req.reveal.map(n=>'Q'+n).join(' ')):(s.reveal||[]);
 if(s.phase===phase&&s.slide===slide&&reveal.join()===(s.reveal||[]).join()&&JSON.stringify(game)===JSON.stringify(s.game||null))return {session:publicSession_(s)};
 s.phase=phase;s.slide=slide;s.reveal=reveal;s.game=game;s.version++;s.updated=now();sheet_('sessions').getRange(s.row,1,1,HEAD.sessions.length).setValues([sessionRow_(s)]);SpreadsheetApp.flush();saveSessionCache_(s);return {session:publicSession_(s)}
})}
function teacherPoll_(req){const s=sessionById_(req.id),list=roster_(s.id),known=new Map(Array.isArray(req.known)?req.known.slice(0,MAX_STUDENTS).filter(a=>Array.isArray(a)&&a.length===2):[]);
 return {session:publicSession_(s),changed:list.filter(p=>known.get(p.id)!==p.version),removed:[...known.keys()].filter(id=>!list.some(p=>p.id===id)),count:list.length}
}
function join_(req){return lock_(()=>{
 const s=sessionByCode_(req.code,true);need_(tokenOK_(req.resumeToken),'Missing private resume code.');
 const digest=hash(req.resumeToken),existing=findRow_('students',16,digest);
 if(existing){const r=studentFrom_(readRow_('students',existing),existing);need_(r.sessionId===s.id,'Resume code belongs to another session.');saveStudentCache_(r);return {session:publicSession_(s),student:publicPerson_(r.person)}}
 need_(s.phase!=='closed','This class session has ended. Ask your teacher for a current code.');const name=clean_(req.name,75);need_(name.length>=2,'Enter your name.');
 const list=roster_(s.id,true);need_(list.length<MAX_STUDENTS,'This session is full. Ask your teacher for help.');
 const id=Utilities.getUuid(),x={id,sessionId:s.id,code:s.code,digest,person:emptyPerson_(name,id)},sh=sheet_('students');sh.appendRow(rowStudent_(x));x.row=sh.getLastRow();SpreadsheetApp.flush();saveStudentCache_(x);updateRoster_(x);return {session:publicSession_(s),student:publicPerson_(x.person)}
})}
function studentPoll_(req){const s=sessionById_(req.id),x=studentByToken_(s.id,req.resumeToken);return {gameView:s.phase==='game'&&s.game?gameView_(s,x.person):null,session:Number(req.version)===s.version?null:publicSession_(s),student:Number(req.studentVersion)===x.person.version?null:publicPerson_(x.person)}}
function validCanva_(v){const u=String(v||'').trim();need_(u.length<=1200&&/^https:\/\/(?:www\.)?canva\.com\/design\/[a-zA-Z0-9_-]+(?:[/?#][^\s<>"']*)?$/.test(u),'Paste a valid Canva design URL.');return u}
function patch_(req){return lock_(()=>{
 const s=sessionById_(req.id,true),x=studentByToken_(s.id,req.resumeToken,true),p=x.person,before=JSON.stringify(p),v=req.patch;
 need_(v&&typeof v==='object'&&!Array.isArray(v)&&JSON.stringify(v).length<12000,'Invalid student update.');
 const allowed=['goal','goalStage','resource','checks','project','help','screen','slide','answer','guess'];need_(Object.keys(v).every(k=>allowed.includes(k)),'Invalid student update.');
 if('goal' in v||'goalStage' in v){need_(!p.report,'Your original goal is saved.');const goal=clean_(v.goal,180),stage=v.goalStage||'';need_(goal.length>=2&&(!stage||STAGES.includes(stage)),'Choose or type your goal.');need_(!p.goal||s.phase==='lobby','Your goal is already set.');p.goal=goal;p.goalStage=stage}
 if('resource' in v){need_(v.resource===null||STAGES.includes(v.resource),'Choose a valid resource.');p.resource=v.resource}
 if('checks' in v){need_(v.checks&&typeof v.checks==='object'&&!Array.isArray(v.checks),'Invalid checklist.');Object.keys(v.checks).forEach(k=>{need_(STAGES.includes(k)&&Array.isArray(v.checks[k])&&v.checks[k].every(i=>Number.isInteger(i)&&i>=0&&i<4),'Invalid checklist.');p.checks[k]=[...new Set(v.checks[k])]})}
 if('project' in v)p.project=validCanva_(v.project);
 if('help' in v){need_(typeof v.help==='boolean','Invalid help request.');p.help=v.help}
 if('screen' in v){need_(['lobby','slides','work','exit'].includes(v.screen),'Invalid screen.');if(!p.report)p.screen=v.screen}
 if('slide' in v){need_(Number.isInteger(v.slide)&&v.slide>=0&&v.slide<6,'Invalid slide.');if(!p.report)p.slide=v.slide}
 if('answer' in v){const a=v.answer;need_(a&&QUIZZES.includes(a.index)&&Number.isInteger(a.choice)&&a.choice>=0&&a.choice<3,'Invalid answer.');need_(p.answers[a.index]===undefined||p.answers[a.index]===a.choice,'Your answer is already locked in.');p.answers[a.index]=a.choice}
 if('guess' in v){const g=v.guess||{},r=Number(g.round);need_(s.phase==='game'&&s.game&&s.game.stage==='guess'&&r===s.game.round,'This round is closed.');p.game=p.game||{};need_(!p.game[r],'Your answer is already locked in.');const skip=!!g.skip,text=skip?'':clean_(g.text,100);need_(skip||text.length>=1,'Type a movie title.');p.game[r]={t:text,skip,ok:!skip&&gameCorrect_(text,r),at:now()}}
 if(JSON.stringify(p)!==before)persistStudent_(x);return {session:publicSession_(s),student:publicPerson_(p)}
})}
function resolveHelp_(req){return lock_(()=>{const s=sessionById_(req.id,true);need_(uuidOK_(req.studentId),'Choose a student.');const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id,'Student not in this session.');if(x.person.help){x.person.help=false;persistStudent_(x)}return {student:publicPerson_(x.person)}})}
const EXIT_REACTIONS=['👍','👏','🎉','💚','⭐','💪','👀'];
function teacherReact_(req){return lock_(()=>{
 const s=sessionById_(req.id,true);need_(uuidOK_(req.studentId),'Choose a student.');need_(typeof req.reaction==='string'&&(req.reaction===''||EXIT_REACTIONS.includes(req.reaction)),'Choose a valid reaction.');
 const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id,'Student not in this session.');need_(x.person.report,'The student has not submitted an exit ticket.');
 if((x.person.report.reaction||'')!==req.reaction){x.person.report.reaction=req.reaction;persistStudent_(x)}
 return {student:publicPerson_(x.person)}
})}
function jpeg_(proof){if(!proof)return null;need_(typeof proof==='string'&&proof.startsWith('data:image/jpeg;base64,'),'Attach a JPEG screenshot.');const b64=proof.slice(23);need_(b64.length<=Math.ceil(MAX_IMAGE/3)*4+8&&/^[A-Za-z0-9+/]+={0,2}$/.test(b64),'Screenshot is too large. Choose a smaller image.');const bytes=Utilities.base64Decode(b64);need_(bytes.length>=4&&bytes.length<=MAX_IMAGE&&(bytes[0]&255)===255&&(bytes[1]&255)===216&&(bytes[2]&255)===255,'Screenshot is not a valid JPEG.');return bytes}
// Exit ticket is open for everyone once the teacher opens it, and early for students who finished all 4 submit checks.
function exitOpen_(s,p){return s.mode==='self'||['exit','closed'].includes(s.phase)||(p.screen==='exit'&&((p.checks||{}).export||[]).length>=4)}
function submitExit_(req){
 const s=sessionById_(req.id),first=studentByToken_(s.id,req.resumeToken);if(first.person.report)return {session:publicSession_(s),student:publicPerson_(first.person)};
 need_(first.person.goal,'Set your goal first.');need_(exitOpen_(s,first.person),'Wait for your teacher to open the exit ticket.');
 need_(['yes','partial','no'].includes(req.outcome),'Choose how far you got.');const text=clean_(req.text,800);need_(text.length>0,'Enter your reflection.');need_(uuidOK_(req.request),'Invalid submission request.');
 const bytes=jpeg_(req.proof),folderId=prop().getProperty('ACE_LIVE_EVIDENCE_FOLDER');let file=null,committed=false;
 try{
  if(bytes){need_(folderId,'Run setupWorkshop first.');file=DriveApp.getFolderById(folderId).createFile(Utilities.newBlob(bytes,'image/jpeg',s.code+'-'+first.id+'-'+req.request+'.jpg'))}
  return lock_(()=>{const latest=sessionById_(s.id,true),x=studentByToken_(s.id,req.resumeToken,true),p=x.person;if(p.report)return {session:publicSession_(latest),student:publicPerson_(p)};
    need_(exitOpen_(latest,p),'Wait for the exit ticket.');
    p.report={outcome:req.outcome,text,at:now(),fileId:file?file.getId():'',file:bytes?'Screenshot.jpg':'',request:req.request};const sv=surveyFrom_(req.survey);if(sv&&!p.survey)p.survey=sv;p.screen='receipt';p.help=false;persistStudent_(x);committed=true;return {session:publicSession_(latest),student:publicPerson_(p)}
  })
 }finally{if(file&&!committed)try{file.setTrashed(true)}catch{}}
}
// Short feedback sent with the exit ticket: how (0-3), hard (list of 0-6), comment.
function surveyFrom_(v){if(!v||typeof v!=='object'||Array.isArray(v))return null;const how=Number(v.how),hard=Array.isArray(v.hard)?[...new Set(v.hard.map(Number))].filter(i=>Number.isInteger(i)&&i>=0&&i<7):[];if(!Number.isInteger(how)||how<0||how>3)return null;return {how,hard,comment:clean_(String(v.comment||''),500),at:now()}}
function submitSurvey_(req){return lock_(()=>{
 const s=sessionById_(req.id,true),x=studentByToken_(s.id,req.resumeToken,true),p=x.person;
 need_(p.report,'Submit your exit ticket first.');
 if(p.survey)return {session:publicSession_(s),student:publicPerson_(p)};
 const v=req.survey;need_(v&&typeof v==='object'&&!Array.isArray(v),'Choose your survey answers.');
 need_([['ease',4],['helpful',4],['again',3]].every(([k,n])=>Number.isInteger(v[k])&&v[k]>=0&&v[k]<n),'Choose one answer for each survey question.');
 need_(typeof v.comment==='string'&&v.comment.length<=500,'Keep feedback under 500 characters.');
 p.survey={ease:v.ease,helpful:v.helpful,again:v.again,comment:clean_(v.comment,500),at:now()};
 persistStudent_(x);return {session:publicSession_(s),student:publicPerson_(p)}
})}
function teacherProof_(req){const s=sessionById_(req.id);need_(uuidOK_(req.studentId),'Choose a student.');const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id&&x.person.report?.fileId,'No screenshot found.');const bytes=DriveApp.getFileById(x.person.report.fileId).getBlob().getBytes();need_(bytes.length<=MAX_IMAGE,'Screenshot is too large.');return {proof:'data:image/jpeg;base64,'+Utilities.base64Encode(bytes)}}
function doGet(){return HtmlService.createHtmlOutput('<h2>ACE Vodcast Live server</h2><p>Open the <a href="'+PAGE+'#teacher" target="_top">teacher page</a> and connect this /exec URL.</p>').setTitle('ACE Vodcast Live API')}
function doPost(e){let out;try{const raw=e?.postData?.contents||'{}';need_(raw.length<1000000,'Request is too large.');out=api_(JSON.parse(raw))}catch(err){out={error:String(err?.message||err).slice(0,300)}}return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON)}
function api_(r){
 need_(r&&typeof r==='object','Invalid request.');
 switch(r.action){
 case 'health':return {server:true,version:VERSION,setup:!!prop().getProperty('ACE_LIVE_SHEET_ID')&&!!prop().getProperty('ACE_LIVE_TEACHER_KEY')};
 case 'teacherLogin':return teacherLogin_(r.key);
 case 'teacherList':teacher_(r.teacherToken);return teacherList_();
 case 'newSession':teacher_(r.teacherToken);return newSession_(r);
 case 'teacherPoll':teacher_(r.teacherToken);return teacherPoll_(r);
 case 'setSession':teacher_(r.teacherToken);return setSession_(r);
 case 'resolveHelp':teacher_(r.teacherToken);return resolveHelp_(r);
 case 'teacherProof':teacher_(r.teacherToken);return teacherProof_(r);
 case 'gameOverride':teacher_(r.teacherToken);return gameOverride_(r);
 case 'moveStudent':teacher_(r.teacherToken);return moveStudent_(r);
 case 'removeStudent':teacher_(r.teacherToken);return removeStudent_(r);
 case 'teacherReact':teacher_(r.teacherToken);return teacherReact_(r);
 case 'join':return join_(r);
 case 'studentPoll':return studentPoll_(r);
 case 'studentPatch':return patch_(r);
 case 'submitExit':return submitExit_(r);
 case 'submitSurvey':return submitSurvey_(r);
 default:throw new Error('Unknown action.');
 }
}

/* ===== Warm-up game: Christmas movie emojis ===== */
const GAME=[
 {e:'🚂 🎅 🔔',t:'The Polar Express',a:['polar express','polar','polar train','polar expres']},
 {e:'🌃 🧝',t:'Elf',a:['buddy the elf','buddy elf']},
 {e:'🏡 👦 👮',t:'Home Alone',a:['home alone 1']},
 {e:'🎶 🐸 🐷',t:'The Muppet Christmas Carol',a:['muppets christmas carol','muppet christmas carol','muppets christmas','muppet christmas','muppets xmas','muppet xmas','muppets','muppet carol']},
 {e:'💀 🚫 🎅 🎃 🎄',t:'The Nightmare Before Christmas',a:['nightmare before xmas','nightmare before christmas','nightmare','nightmare christmas']},
 {e:'👩‍🦰 👸 ❄️ ❄️ ❄️ ⛄ 💓',t:'Frozen',a:['disney frozen','frozen 1']},
 {e:'😠 👦 🏠 😵 🎅',t:'The Santa Clause',a:['santa clause','santa claus','santa clause movie','santa clause 1']}
];
function gameFrom_(v){const m=String(v||'').match(/^Round (\d+) (guess|reveal|final)$/);return m?{round:Number(m[1])-1,stage:m[2]}:null}
function gamePublic_(g){if(!g)return null;return {round:g.round,stage:g.stage,total:GAME.length,title:g.stage==='guess'?null:GAME[g.round].t}}
function gameNorm_(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\bxmas\b/g,'christmas').replace(/\b(the|a|an|disney|movie|film)\b/g,'').replace(/\s+/g,'')}
function gameDist_(a,b){const d=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i===0?j:j===0?i:0));for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]?1:0));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
function gameCorrect_(text,r){const n=gameNorm_(text),q=GAME[r];if(!n||!q)return false;return [q.t,...q.a].some(v=>{const t=gameNorm_(v);if(n===t)return true;const limit=t.length<=3?0:t.length<=6?1:Math.min(6,Math.ceil(t.length*.3));return Math.abs(n.length-t.length)<=limit&&gameDist_(n,t)<=limit})}
function gamePoints_(list,r){let rank=0;const out={};list.filter(p=>p.game&&p.game[r]).sort((a,b)=>a.game[r].at-b.game[r].at).forEach(p=>{out[p.id]=p.game[r].ok?Math.max(200,1000-100*rank++):100});return out}
function gameScores_(list,g){const done=g.stage==='guess'?g.round:g.round+1,tot={};list.forEach(p=>tot[p.id]=0);for(let r=0;r<done;r++){const pts=gamePoints_(list,r);Object.keys(pts).forEach(k=>tot[k]=(tot[k]||0)+pts[k])}return list.map(p=>({id:p.id,name:p.name,score:tot[p.id]||0})).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name))}
function gameView_(s,me){const g=s.game,list=roster_(s.id).map(p=>p.id===me.id?{...p,game:me.game||{}}:p),scores=gameScores_(list,g),mine=scores.find(p=>p.id===me.id),a=(me.game||{})[g.round];const v={score:mine?mine.score:0,answered:!!a};
 if(g.stage!=='guess'){const pts=gamePoints_(list,g.round),round=list.filter(p=>p.game&&p.game[g.round]);v.mine=a?{text:a.t,skip:a.skip,ok:a.ok,points:pts[me.id]||0}:null;v.good=round.filter(p=>p.game[g.round].ok).length;v.count=round.length;v.board=scores.slice(0,5).map(p=>({name:p.name,score:p.score}));v.place=scores.findIndex(p=>p.id===me.id)+1}
 return v}
// Teacher moves a student: finished (all 4 submit checks + done screen), back to work, or pick a goal again.
function moveStudent_(req){return lock_(()=>{const s=sessionById_(req.id,true);need_(uuidOK_(req.studentId),'Choose a student.');const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id,'Student not in this session.');const p=x.person,to=String(req.to);need_(!p.report,'This student already turned in an exit ticket.');
 if(to==='finished'){p.checks=p.checks||{};p.checks.export=[0,1,2,3];p.screen='exit';p.help=false}else if(to==='work'){p.screen='work'}else if(to==='goal'){p.goal='';p.goalStage=''}else if(/^page:(home|script|record|edit|export)$/.test(to)){const pg=to.slice(5);p.resource=pg==='home'?null:pg;p.screen='work';p.sendTo={page:pg,at:now()}}else need_(false,'Unknown move.');
 persistStudent_(x);return {student:publicPerson_(x.person)}})}
// Teacher removes a student (e.g. a test row). The Sheet row stays, tagged 'removed:<session>', so nothing is lost.
function removeStudent_(req){return lock_(()=>{const s=sessionById_(req.id,true);need_(uuidOK_(req.studentId),'Choose a student.');const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id,'Student not in this session.');
 sheet_('students').getRange(i,2).setValue('removed:'+s.id);SpreadsheetApp.flush();drop_('student:'+x.digest);drop_('roster:'+s.id);return {removed:x.id}})}
function gameOverride_(req){return lock_(()=>{const s=sessionById_(req.id,true);need_(uuidOK_(req.studentId),'Choose a student.');const r=Number(req.round);const i=findRow_('students',1,req.studentId);need_(i,'Student not found.');const x=studentFrom_(readRow_('students',i),i);need_(x.sessionId===s.id,'Student not in this session.');const a=x.person.game&&x.person.game[r];need_(a&&!a.skip,'Nothing to change.');a.ok=!a.ok;persistStudent_(x);return {student:publicPerson_(x.person)}})}
