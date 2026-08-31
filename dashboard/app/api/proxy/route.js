import {NextResponse} from 'next/server';
export async function GET(req){
 const path=new URL(req.url).searchParams.get('path')||'/health';
 const base=process.env.BOT_API_URL;
 const secret=process.env.BOT_API_SECRET;
 if(!base)return NextResponse.json({error:'BOT_API_URL missing'},{status:500});
 try{const r=await fetch(base.replace(/\/$/,'')+path,{headers:{'x-api-secret':secret||''},cache:'no-store'});return NextResponse.json(await r.json(),{status:r.status});}
 catch(e){return NextResponse.json({error:String(e)},{status:502})}
}
