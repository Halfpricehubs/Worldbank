import type { Request, Response } from 'express';
import { db, ensureTransferRequestsTable } from '../../../db/client.js';
import { transferRequests, bankAccounts } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
export default async function handler(req: Request,res: Response){
 await ensureTransferRequestsTable();
 let userId:string|null=null;try{const s=await getAuth().api.getSession({headers:req.headers as Record<string,string>});userId=s?.user?.id??null;}catch{}
 if(!userId)return res.status(401).json({error:'Unauthorized'});
 const rows=await db.select().from(transferRequests).where(eq(transferRequests.customerId,userId)).orderBy(desc(transferRequests.createdAt)).limit(100);
 const requests=await Promise.all(rows.map(async r=>{const [from]=await db.select({label:bankAccounts.label,accountNumber:bankAccounts.accountNumber}).from(bankAccounts).where(eq(bankAccounts.id,r.fromAccountId)).limit(1);const [to]=r.toAccountId?await db.select({label:bankAccounts.label,accountNumber:bankAccounts.accountNumber}).from(bankAccounts).where(eq(bankAccounts.id,r.toAccountId)).limit(1):[];return {...r,fromAccount:from??null,toAccount:to??null};}));
 return res.json({ok:true,requests});
}
