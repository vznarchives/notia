/** Deployment gate: verify the actual hosted save path, then roll all test records back. */
import fs from "node:fs/promises";
import postgres from "postgres";
import { createDb } from "../../src/db/create";
import { verifyLearningPersistence,verifyExamPaperPersistence } from "../../src/server/verify-learning-persistence";

async function main(){
 const url=process.env.DATABASE_URL || process.env.POSTGRES_URL;
 if(!url)throw new Error("Hosted database configuration is missing.");
 if(!process.env.AUTH_SECRET || !process.env.NOTIA_PASSCODE_HASH)throw new Error("Private sign-in configuration is missing.");
 if(!process.env.OPENAI_API_KEY && !process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN)throw new Error("Server AI configuration is missing.");
 const schemaClient=postgres(url,{prepare:false,max:1,connect_timeout:15,idle_timeout:2});
 try{
  await schemaClient.begin(async tx=>{
   await tx`select pg_advisory_xact_lock(hashtext('notia-deployment-schema'))`;
   const [state]=await tx`select to_regclass('public.learning_events') as events,to_regclass('public.question_attempts') as attempts,to_regclass('public.topic_mastery') as mastery,to_regclass('public.assessment_completion') as completion,to_regclass('public.exam_papers') as papers,to_regclass('public._notia_migrations') as tracker`;
   if(!state.events || !state.attempts || !state.mastery)throw new Error("Required learning tables are missing; review hosted migrations.");
   if(!state.completion){
    await tx.unsafe(await fs.readFile('supabase/migrations/0008_assessment_completion.sql','utf8'));
    if(state.tracker)await tx`insert into public._notia_migrations(name) values ('0008_assessment_completion.sql') on conflict do nothing`;
    console.info('Added the missing assessment completion table; existing records preserved.');
   }
   if(!state.papers){await tx.unsafe(await fs.readFile('supabase/migrations/0009_exam_papers.sql','utf8'));if(state.tracker)await tx`insert into public._notia_migrations(name) values ('0009_exam_papers.sql') on conflict do nothing`;console.info('Added private exam-paper storage; existing coursework preserved.');}
  });
 }finally{await schemaClient.end();}
 const db=await createDb({databaseUrl:url});
 try{await verifyLearningPersistence(db);await verifyExamPaperPersistence(db);}
 finally{await (db as unknown as {$client:{end():Promise<void>}}).$client.end();}
}
main().catch(()=>{console.error('Production verification failed. Check hosted database schema, private sign-in settings, and server AI configuration. No test academic records are retained.');process.exitCode=1;});
