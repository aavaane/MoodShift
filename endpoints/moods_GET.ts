import superjson from "superjson";
import {db} from "../helpers/db";
import {getServerUserSession} from "../helpers/getServerUserSession";
import {NotAuthenticatedError} from "../helpers/getSetServerSession";
export async function handle(request:Request){try{const {user}=await getServerUserSession(request);const rows=await db.selectFrom("moodCheckins").select(["id","mood","createdAt"]).where("userId","=",String(user.id)).orderBy("createdAt","desc").limit(120).execute();return new Response(superjson.stringify({checkins:rows.map(r=>({...r,id:String(r.id)}))}),{headers:{"Content-Type":"application/json","Cache-Control":"private, no-store"}})}catch(error){const status=error instanceof NotAuthenticatedError?401:500;return new Response(superjson.stringify({error:status===401?"Please sign in to view mood history.":"Could not load mood history."}),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}})}}
