import { z } from "zod";
import superjson from "superjson";
export const schema=z.object({title:z.string().max(160).default(""),content:z.string().trim().min(1).max(20000)});
export type InputType=z.infer<typeof schema>;
export type OutputType={entry:{id:string;title:string;content:string;createdAt:Date;updatedAt:Date}};
export const postDiary=async(body:InputType,init?:RequestInit):Promise<OutputType>=>{const valid=schema.parse(body);const result=await fetch("/_api/diary",{method:"POST",body:superjson.stringify(valid),...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});if(!result.ok){const e=superjson.parse<{error:string}>(await result.text());throw new Error(e.error)}return superjson.parse<OutputType>(await result.text())};
