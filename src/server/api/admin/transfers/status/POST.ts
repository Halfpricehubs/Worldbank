import type { Request, Response } from 'express';
import { db, ensureTransferRequestsTable } from '../../../../db/client.js';
import { transferRequests, bankAccounts, transactions } from '../../../../db/schema.js';
import { eq, inArray, asc } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';
import { randomUUID } from 'node:crypto';
export default async function handler(req:Request,res:Response){
 await ensureTransferRequestsTable();
 const admin=await requireAdmin(req,res);if(!admin)return;
 const {requestId,decision,message}=req.body as {requestId?:string;decision?:string;message?:string};
 if(!requestId||!['approved','declined'].includes(String(decision)))return res.status(400).json({error:'A request ID and approve/decline decision are required.'});
 if(typeof message==='string'&&message.length>2000)return res.status(400).json({error:'Message must be 2,000 characters or fewer.'});
 try{
  const result=await db.transaction(async tx=>{
   const [request]=await tx.select().from(transferRequests).where(eq(transferRequests.id,requestId)).for('update').limit(1);
   if(!request)throw new Error('NOT_FOUND');if(request.status!=='pending')throw new Error('ALREADY_REVIEWED');
   if(decision==='approved'&&request.type==='internal'){
    const ids=[request.fromAccountId,request.toAccountId!];const accounts=await tx.select().from(bankAccounts).where(inArray(bankAccounts.id,ids)).orderBy(asc(bankAccounts.id)).for('update');
    const from=accounts.find(a=>a.id===request.fromAccountId&&a.customerId===request.customerId),to=accounts.find(a=>a.id===request.toAccountId&&a.customerId===request.customerId);
    if(!from||!to)throw new Error('ACCOUNT_NOT_FOUND');if(from.transferRestricted)throw new Error('TRANSFER_RESTRICTED');
    const cents=Math.round(Number(request.amount)*100),fb=Math.round(Number(from.balance)*100),fa=Math.round(Number(from.availableBalance)*100),tb=Math.round(Number(to.balance)*100),ta=Math.round(Number(to.availableBalance)*100);
    if(fb<cents||fa<cents)throw new Error('INSUFFICIENT_FUNDS');
    await tx.update(bankAccounts).set({balance:((fb-cents)/100).toFixed(2),availableBalance:((fa-cents)/100).toFixed(2)}).where(eq(bankAccounts.id,from.id));
    await tx.update(bankAccounts).set({balance:((tb+cents)/100).toFixed(2),availableBalance:((ta+cents)/100).toFixed(2)}).where(eq(bankAccounts.id,to.id));
    const id='TRF-'+randomUUID().replace(/-/g,'').toUpperCase(),date=new Date().toISOString().slice(0,10);
    await tx.insert(transactions).values([{txnId:id+'-D',accountId:from.id,date,description:'Approved transfer to '+to.label+(request.memo?' — '+request.memo:''),amount:(-cents/100).toFixed(2),currency:request.currency,category:'Transfer'},{txnId:id+'-C',accountId:to.id,date,description:'Approved transfer from '+from.label,amount:(cents/100).toFixed(2),currency:request.currency,category:'Transfer'}]);
   } else if(decision==='approved'&&request.type==='external') {
    // External approval debits the sandbox ledger only. No wire/ACH settlement occurs.
    const [from]=await tx.select().from(bankAccounts).where(eq(bankAccounts.id,request.fromAccountId)).for('update').limit(1);
    if(!from||from.customerId!==request.customerId)throw new Error('ACCOUNT_NOT_FOUND');
    if(from.transferRestricted)throw new Error('TRANSFER_RESTRICTED');
    const cents=Math.round(Number(request.amount)*100),fb=Math.round(Number(from.balance)*100),fa=Math.round(Number(from.availableBalance)*100);
    if(fb<cents||fa<cents)throw new Error('INSUFFICIENT_FUNDS');
    await tx.update(bankAccounts).set({balance:((fb-cents)/100).toFixed(2),availableBalance:((fa-cents)/100).toFixed(2)}).where(eq(bankAccounts.id,from.id));
    const id='EXT-'+randomUUID().replace(/-/g,'').toUpperCase(),date=new Date().toISOString().slice(0,10);
    await tx.insert(transactions).values({
      txnId:id,accountId:from.id,date,
      description:'External transfer approved — awaiting external settlement to '+(request.recipientName||'recipient')+' at '+(request.bankName||'external bank'),
      amount:(-cents/100).toFixed(2),currency:request.currency,category:'Transfer',
    });
   }
   const [updated]=await tx.update(transferRequests).set({status:decision,adminMessage:message?.trim()||null,reviewedBy:admin.id,reviewedAt:new Date()}).where(eq(transferRequests.id,requestId)).returning();return updated;
  });
  return res.json({ok:true,request:result});
 }catch(e){const code=e instanceof Error?e.message:'';if(code==='NOT_FOUND')return res.status(404).json({error:'Transfer request not found.'});if(code==='ALREADY_REVIEWED')return res.status(409).json({error:'This request has already been reviewed.'});if(code==='ACCOUNT_NOT_FOUND')return res.status(409).json({error:'One of the accounts no longer exists.'});if(code==='TRANSFER_RESTRICTED')return res.status(409).json({error:'The source account is currently restricted.'});if(code==='INSUFFICIENT_FUNDS')return res.status(409).json({error:'The source account no longer has sufficient funds.'});throw e;}
}
