import type { Request, Response } from 'express';
import handler from '../POST.js';

export default async function externalHandler(req:Request,res:Response){
 req.body={...req.body,type:'external'};
 return handler(req,res);
}
