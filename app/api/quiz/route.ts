import postgres from 'postgres'
export const runtime='nodejs'
let sql: ReturnType<typeof postgres> | undefined
let ready: Promise<unknown> | undefined
async function database(){
 const url=process.env.DATABASE_URL || process.env.POSTGRES_URL
 if(!url) throw new Error('Missing database URL')
 const db=sql??=postgres(url,{max:2,prepare:false,idle_timeout:15,connect_timeout:10})
 ready??=db`CREATE TABLE IF NOT EXISTS quizmint_attempts (
   id text PRIMARY KEY, name text NOT NULL, phone text NOT NULL,
   started text NOT NULL, finished text, score integer, answers text
 )`.catch(err=>{ready=undefined;throw err})
 await ready
 return db
}
import {bank,grade} from './questions'
import {excel} from './excel'
const fail=(error:string,status=400)=>Response.json({error},{status})
const ist=(s:string|null)=>s?new Date(Date.parse(s)+19800000).toISOString().slice(0,19).replace('T',' '):''
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request')
 const x=await req.json().catch(()=>null) as any
 try {
 if(!process.env.DATABASE_URL && !process.env.POSTGRES_URL)return fail('Organizer setup needed. Connect Postgres and redeploy.',503)
 const now=new Date().toISOString()
 if(x?.action==='export'){
 const secret=process.env.RESULTS_KEY
 if(!secret||x.key!==secret)return fail('Check your organizer access code.',403)
 const db=await database()
 const rows=await db`SELECT name,phone,started,finished,score,answers FROM quizmint_attempts ORDER BY started DESC`
 const bytes=excel([['Name','Phone number','Status','Marks / 30','Percentage (%)','Started (IST)','Submitted (IST)',...bank.map((_,i)=>'Q'+(i+1))],...rows.map(r=>[r.name,r.phone,r.finished?'Completed':'Started',r.score,r.score===null?null:Math.round(r.score*100/30),ist(r.started),ist(r.finished),...(JSON.parse(r.answers||'[]') as number[]).map(i=>'ABCD'[i])])])
 return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="QuizMint.xlsx"','Cache-Control':'no-store'}})
 }
 if(x?.action==='start'){
 const name=String(x.name??'').trim(),phone=String(x.phone??'').replace(/[ ()-]/g,'')
 if(!/\p{L}/u.test(name)||name.length>80||/[\x00-\x1f]/.test(name))return fail('Enter your full name.')
 if(!/^\+?\d{10,15}$/.test(phone))return fail('Enter a phone number with 10 to 15 digits.')
 const id=crypto.randomUUID()
 const db=await database()
 await db`INSERT INTO quizmint_attempts (id,name,phone,started) VALUES (${id},${name},${phone},${now})`
 return Response.json({id,questions:bank.map(q=>q.slice(0,6))})
 }
 const a=x?.answers
 if(typeof x?.id!=='string'||!Array.isArray(a)||a.length!==30||!a.every(v=>Number.isInteger(v)&&v>=0&&v<=3))return fail('Answer all 30 questions.')
 const db=await database()
 await db`UPDATE quizmint_attempts SET score=${grade(a)},finished=${now},answers=${JSON.stringify(a)}
   WHERE id=${x.id} AND finished IS NULL`
 const [r]=await db`SELECT score FROM quizmint_attempts WHERE id=${x.id}`
 return r?Response.json(r):fail('Attempt not found.',404)
 }catch{
 return fail('Could not access the results database. Please retry or contact the organizer.',503)
 }
}
