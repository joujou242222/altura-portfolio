// Explicit one-time operation, never called from a build or deployment hook.
// The caller must authorize a NEW empty Neon database and provide private env.
const {PrismaClient}=require('@prisma/client');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
async function main(){
  const env=process.env;
  if(env.NODE_ENV!=='production'||env.PORTFOLIO_DEMO_ENABLED!=='true'||env.DEMO_PROVISION_EMPTY!=='true'||env.PAYMENT_MODE!=='mock')throw new Error('Explicit portfolio provisioning configuration required.');
  const url=new URL(env.DATABASE_URL||'');
  if(!['postgres:','postgresql:'].includes(url.protocol)||url.pathname!=='/altura_demo')throw new Error('Only a dedicated altura_demo database may be provisioned.');
  const {envValidationSchema}=require('../dist/src/common/config/env.validation');
  if(envValidationSchema.validate(env,{allowUnknown:true}).error)throw new Error('Portfolio environment validation failed.');
  const db=new PrismaClient();
  try{
    const tables=await db.$queryRaw`SELECT tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema')`;
    if(tables.length)throw new Error('Refusing to migrate or seed a non-empty database. No existing database is overwritten.');
  }finally{await db.$disconnect();}
  for(const args of [['node_modules/prisma/build/index.js','migrate','deploy'],['dist/prisma/seed.js']]){
    const result=spawnSync(process.execPath,args,{cwd:path.resolve(__dirname,'..'),env,encoding:'utf8',windowsHide:true});
    // Never forward Prisma diagnostics that could contain credentials.
    if(result.status!==0)throw new Error('Provisioning step failed. Inspect provider diagnostics privately; do not rerun seed against populated data.');
  }
  console.log('New empty altura_demo database migrated and populated with synthetic catalog and demo admin.');
}
main().catch(()=>{console.error('Portfolio provisioning refused or failed. No reset, overwrite, or credential output was performed.');process.exitCode=1;});
