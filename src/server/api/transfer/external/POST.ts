import type { Request, Response } from 'express';
import { db, ensureTransferRequestsTable } from '../../../db/client.js';
import { bankAccounts, transferRequests } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req:Request,res:Response){
 await ensureTransferRequestsTable();
 let userId:string|null=null;try{const s=await getAuth().api.getSession({headers:req.headers as Record<string,string>});userId=s?.user?.id??null;}catch{}
 if(!userId)return res.status(401).json({error:'Unauthorized'});
 const {fromAccountId,amount:rawAmount,recipientName,bankName,accountNumber,routingOrIban,memo}=req.body as Record<string,unknown>;
 const amount=Number(rawAmount);
 if(typeof fromAccountId!=='string'||!Number.isFinite(amount)||amount<=0||Math.abs(amount*100-Math.round(amount*100))>1e-7)return res.status(400).json({error:'Enter a valid source account and amount.'});
 if(![recipientName,bankName,accountNumber,routingOrIban].every(v=>typeof v==='string'&&v.trim()))return res.status(400).json({error:'Complete the recipient and bank details.'});
 const [from]=await db.select().from(bankAccounts).where(eq(bankAccounts.id,fromAccountId)).limit(1);
 if(!from||from.customerId!==userId)return res.status(403).json({error:'Source account not found or does not belong to you.'});
 if(Number(from.balance)<amount||Number(from.availableBalance)<amount)return res.status(400).json({error:'Insufficient available funds.'});
 const [created]=await db.insert(transferRequests).values({
  id:randomUUID(),customerId:userId,fromAccountId,type:'external',recipientName:String(recipientName).trim().slice(0,255),
  bankName:String(bankName).trim().slice(0,255),accountNumber:String(accountNumber).trim().slice(0,64),
  routingOrIban:String(routingOrIban).trim().slice(0,64),amount:amount.toFixed(2),currency:from.currency??'USD',
  memo:typeof memo==='string'?memo.trim().slice(0,512):null,status:'pending'
 }).returning({id:transferRequests.id});
 return res.status(201).json({ok:true,requestId:created.id,status:'pending',message:'External transfer request submitted for administrator review. No funds have been deducted.'});
}
