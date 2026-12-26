'use client'
import {useState,useEffect} from 'react'
import {Layers,LockKeyhole,UserRound,Phone,ShieldCheck,ListChecks,Clock3,Award,Sparkles,Check,FileSpreadsheet,BookOpen} from 'lucide-react'
type State={id:string,questions:string[][],answers:number[],index:number}
export default function Home(){
 const [s,set]=useState<State|null>(null),[mark,score]=useState<number|null>(null),[admin,toggle]=useState(false),[error,msg]=useState(''),[busy,wait]=useState(false)
 useEffect(()=>{try{set(JSON.parse(sessionStorage.quiz||'null'))}catch{}},[])
 function save(v:State|null){set(v);try{sessionStorage.quiz=JSON.stringify(v)}catch{}}
 async function send(data:any){
 wait(true);msg('')
 try{
 const r=await fetch('/api/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok){msg((await r.json() as {error:string}).error||'Please try again.');return}
 if(data.action==='export'){
 const a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download='QuizMint.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }else if(data.action==='start'){save({...(await r.json() as State),answers:Array(30).fill(-1),index:0})}
 else{score((await r.json() as {score:number}).score);save(null)}
 }catch{msg('Could not connect. Please try again.')}finally{wait(false)}
 }
 const i=s?.index??0,q=s?.questions[i],alert=error&&<p role="alert">{error}</p>
 return <><header><div className="brand"><span><Layers size={25}/></span>QuizMint</div>
 {!s&&mark===null?<button className="link" disabled={busy} onClick={()=>{msg('');toggle(!admin)}}>{admin?<><BookOpen/>Assessment</>:<><LockKeyhole/>Organizer</>}</button>:<strong>AI Basics</strong>}</header>
 {s&&q?<main className="center"><section className="card quiz">
 <div className="row"><strong>Question {i+1} of 30</strong><small>{q[0]}</small></div>
 <progress value={i+1} max={30}/>
 <h2 aria-live="polite">{q[1]}</h2>
 {q.slice(2).map((option,j)=><button key={i+'-'+j} className="option" disabled={busy} aria-pressed={s.answers[i]===j} onClick={()=>save({...s,answers:s.answers.map((a,k)=>k===i?j:a)})}><b>{'ABCD'[j]}</b>{option}{s.answers[i]===j&&<Check/>}</button>)}
 {alert}<div className="row actions"><button className="back" disabled={!i||busy} onClick={()=>save({...s,index:i-1})}>Previous</button><button className="primary" disabled={busy||s.answers[i]<0} onClick={()=>i===29?send({id:s.id,answers:s.answers}):save({...s,index:i+1})}>{busy?'Submitting…':i===29?'Submit assessment':'Next question'}</button></div>
 </section></main>:mark!==null?<main className="center"><section className="card result"><Award size={58}/><h2>Assessment complete!</h2><h1>{mark} / 30</h1><p>You answered {mark} questions correctly and scored {Math.round(mark/30*100)}%.</p><button className="primary" onClick={()=>score(null)}>New participant</button></section></main>:
 <main className="intro"><div className="hero"><small><Sparkles size={16}/> Beginner level</small><h1>AI Basics<br/><em>Assessment</em></h1>
 <p>Test your knowledge of AI, ChatGPT, prompting, video editing, NotebookLM and NoteGPT.</p>
 <div className="facts"><span><ListChecks/>30 questions</span><span><Award/>30 marks</span><span><Clock3/>No time limit</span></div>
 <img src="/bot.svg" alt=""/></div>
 <form key={String(admin)} className="card" onSubmit={e=>{e.preventDefault();send({action:admin?'export':'start',...Object.fromEntries(new FormData(e.currentTarget))})}}>
 {admin?<><FileSpreadsheet color="#6940de" size={38}/><h2>Organizer results</h2><p>Download all attempts, marks and answers as an Excel workbook.</p><label>Access code<div><LockKeyhole/><input required type="password" name="key" placeholder="Enter organizer code"/></div></label></>:<>
 <h2>Let’s get started</h2><p>Enter your details to begin the assessment.</p>
 <label>Full name<div><UserRound/><input required name="name" autoComplete="name" placeholder="Enter your full name" maxLength={80}/></div></label>
 <label>Phone number<div><Phone/><input required name="phone" autoComplete="tel" type="tel" maxLength={22} placeholder="Enter your phone number"/></div></label></>}
 {alert}<button className="primary" disabled={busy}>{busy?'Please wait…':admin?'Download Excel':'Start assessment'}</button>
 {!admin&&<footer><ShieldCheck/>Your details and results will be saved for the assessment organizer.</footer>}
 </form></main>}</>
}
