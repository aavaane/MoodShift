import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
export async function handle(request: Request) {
 try { const {user}=await getServerUserSession(request); const entries=await db.selectFrom("diaryEntries").select(["id","title","content","createdAt","updatedAt"]).where("userId","=",String(user.id)).orderBy("updatedAt","desc").limit(100).execute(); return new Response(superjson.stringify({entries:entries.map(e=>({...e,id:String(e.id)}))}),{headers:{"Content-Type":"application/json","Cache-Control":"private, no-store"}}); }
 catch(error){const status=error instanceof NotAuthenticatedError?401:500;return new Response(superjson.stringify({error:status===401?"Please sign in to access your private diary.":"Could not load your diary."}),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});}
}
