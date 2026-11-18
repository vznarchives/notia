import { desc,eq } from "drizzle-orm";
import { currentUserId } from "@/server/auth";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
export async function GET(){
 const userId=await currentUserId();if(!userId)return new Response(null,{status:401});
 const [last]=await(await getDb()).select({id:t.learningEvents.id}).from(t.learningEvents).where(eq(t.learningEvents.userId,userId)).orderBy(desc(t.learningEvents.createdAt),desc(t.learningEvents.id)).limit(1);
 return Response.json({last:last?.id??null},{headers:{"Cache-Control":"private, no-store"}});
}
