import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { contextSchema,ACTIONS } from '@/lib/guru/workspace';
import { GuruProviderError, MODEL_IDS } from '@/lib/guru/planner';
import { assertPublicPricing } from '@/lib/guru/pricing';
import { historySchema } from '@/lib/guru/chat';
import { conversationTurn } from '@/lib/guru/conversation';
import { currentEvidence } from '@/lib/guru/tools';
import { publicCaps, recordTurnUsage, reserveTurn, GuruLimitError } from '@/lib/guru/budget';

import { visitorIdentity } from '@/lib/guru/visitor';
import { testBrowserIdentity } from '@/lib/guru/test-browser';
import { allowanceMessage } from '@/lib/guru/allowance';
import { guruOriginAllowed } from '@/lib/guru/origin';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const input=z.object({id:z.string().uuid(),history:historySchema.min(1),context:contextSchema,evidenceActions:z.array(z.enum(ACTIONS)).max(3)}).strict();
const unavailable=()=>NextResponse.json({mode:'guided',error:'Connected guru is temporarily unavailable. You can continue in guided mode.'},{status:503,headers:{'Cache-Control':'no-store'}});
export async function POST(req:Request){
 // Explicit deployment configuration is separate from implementing the feature.
 if(process.env.AFFINITY_GURU_ENABLED!=='1'||!process.env.AFFINITY_OPENAI_API_KEY)return unavailable();
 if(!guruOriginAllowed(req,process.env))return NextResponse.json({error:'Use guru from this site.'},{status:403});
 let cookie:string|undefined;
 let failureStage='configuration';
 const withCookie=(response:NextResponse)=>{if(cookie)response.headers.set('Set-Cookie',cookie);return response;};
 try{
  const {monthly,daily}=publicCaps(process.env);
  const visitor=visitorIdentity(req,process.env.AFFINITY_GURU_VISITOR_SECRET,process.env.AFFINITY_GURU_CLIENT_IP_HEADER);
  cookie=visitor.cookie;
  const tester=testBrowserIdentity(visitor.identity,process.env.AFFINITY_GURU_TEST_BROWSER);
  const model=z.enum(MODEL_IDS).parse(process.env.AFFINITY_GURU_MODEL);
  failureStage='request';
  const reader=req.body?.getReader();if(!reader)return unavailable();
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();return NextResponse.json({error:'Please shorten this question.'},{status:413});}chunks.push(value);}
  const body=input.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  failureStage='evidence';
  // History is not source authority. Re-read applicable evidence through the
  // actual allowlisted tools; never accept client- or model-supplied coverage.
  const evidence=await currentEvidence(body.evidenceActions,body.context);
  failureStage='request-build';
  const reply=await conversationTurn({
   model,history:body.history,context:body.context,evidence,key:process.env.AFFINITY_OPENAI_API_KEY,
   checkPricing:(id)=>{failureStage='pricing';return assertPublicPricing(id);},
   reserve:(reservedMicro)=>{failureStage='reservation';return reserveTurn(prisma,body.id,monthly,daily,tester??visitor.identity,reservedMicro,Boolean(tester));},
   onDispatch:()=>{failureStage='provider';},
   recordUsage:async(usage)=>{failureStage='usage';await recordTurnUsage(prisma,body.id,usage);failureStage='reply';},
  });
  return withCookie(NextResponse.json({mode:'connected',reply,evidence},{headers:{'Cache-Control':'no-store'}}));
 }catch(error){
  if(error instanceof GuruLimitError)return withCookie(NextResponse.json({mode:'guided',code:'guru_limit',scope:error.scope,window:error.window,error:allowanceMessage(error.scope,error.window)},{status:429,headers:{'Cache-Control':'no-store','Retry-After':String(error.retryAfter)}}));
  if(failureStage==='request'&&(error instanceof z.ZodError||error instanceof SyntaxError)){
   return withCookie(NextResponse.json({error:'Guru could not read this request.'},{status:400,headers:{'Cache-Control':'no-store'}}));
  }
  // No request body, raw upstream error, credentials or identifiers in logs.
  const providerFailure=error instanceof GuruProviderError?` ${error.status} ${error.code??'unclassified'}`:'';
  console.warn(`[guru] Connected turn unavailable: ${failureStage}${providerFailure}`);
  return withCookie(unavailable());
 }
}
