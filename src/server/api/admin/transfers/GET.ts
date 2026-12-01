import type { Request, Response } from 'express';
import { db, ensureTransferRequestsTable } from '../../../db/client.js';
import { transferRequests, customers, bankAccounts } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';
export default async function handler(req:Request,res:Response){
 await ensureTransferRequestsTable();
 if(!await requireAdmin(req,res))return;
 const rows=await db.select().from(transferRequests).orderBy(desc(transferRequests.createdAt)).limit(500);
 const requests=await Promise.all(rows.map(async r=>{const [customer]=await db.select({firstName:customers.firstName,lastName:customers.lastName,email:customers.email}).from(customers).where(eq(customers.id,r.customerId)).limit(1);const [from]=await db.select({label:bankAccounts.label,accountNumber:bankAccounts.accountNumber}).from(bankAccounts).where(eq(bankAccounts.id,r.fromAccountId)).limit(1);const [to]=r.toAccountId?await db.select({label:bankAccounts.label,accountNumber:bankAccounts.accountNumber}).from(bankAccounts).where(eq(bankAccounts.id,r.toAccountId)).limit(1):[];return {...r,customer:customer??null,fromAccount:from??null,toAccount:to??null};}));
 return res.json({ok:true,requests});
}
