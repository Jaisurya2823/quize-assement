import {env} from 'cloudflare:workers'
import {getDb} from '../../../db'
import {attempts} from '../../../db/schema'
import {and,eq,isNull,desc} from 'drizzle-orm'
import {bank,grade} from './questions'
import {excel} from './excel'
const fail=(error:string,status=400)=>Response.json({error},{status})
const ist=(s:string|null)=>s?new Date(Date.parse(s)+19800000).toISOString().slice(0,19).replace('T',' '):''
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request')
 const x=await req.json().catch(()=>null) as any
 const db=getDb(),now=new Date().toISOString()
 if(x?.action==='export'){
 const secret=(env as any).RESULTS_KEY
 if(!secret||x.key!==secret)return fail('Check your organizer access code.',403)
 const rows=await db.select().from(attempts).orderBy(desc(attempts.started))
 const bytes=excel([['Name','Phone number','Status','Marks / 30','Percentage (%)','Started (IST)','Submitted (IST)',...bank.map((_,i)=>'Q'+(i+1))],...rows.map(r=>[r.name,r.phone,r.finished?'Completed':'Started',r.score,r.score===null?null:Math.round(r.score*100/30),ist(r.started),ist(r.finished),...(JSON.parse(r.answers||'[]') as number[]).map(i=>'ABCD'[i])])])
 return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="QuizMint.xlsx"','Cache-Control':'no-store'}})
 }
 if(x?.action==='start'){
 const name=String(x.name??'').trim(),phone=String(x.phone??'').replace(/[ ()-]/g,'')
 if(!/\p{L}/u.test(name)||name.length>80||/[\x00-\x1f]/.test(name))return fail('Enter your full name.')
 if(!/^\+?\d{10,15}$/.test(phone))return fail('Enter a phone number with 10 to 15 digits.')
 const id=crypto.randomUUID()
 await db.insert(attempts).values({id,name,phone,started:now})
 return Response.json({id,questions:bank.map(q=>q.slice(0,6))})
 }
 const a=x?.answers
 if(typeof x?.id!=='string'||!Array.isArray(a)||a.length!==30||!a.every(v=>Number.isInteger(v)&&v>=0&&v<=3))return fail('Answer all 30 questions.')
 await db.update(attempts).set({score:grade(a),finished:now,answers:JSON.stringify(a)}).where(and(eq(attempts.id,x.id),isNull(attempts.finished)))
 const [r]=await db.select({score:attempts.score}).from(attempts).where(eq(attempts.id,x.id))
 return r?Response.json(r):fail('Attempt not found.',404)
}
