// Run with @electric-sql/pglite installed in the test environment.
const {PGlite}=require('@electric-sql/pglite');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const db=new PGlite();
 const admin='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
 try{
  await db.exec(`create role anon;create role authenticated;
   create schema auth;create table auth.users(id uuid primary key);
   insert into auth.users values ('${admin}'),('${other}');
   create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
   grant usage on schema auth to authenticated;`);
  await db.exec(fs.readFileSync('admin-schema.sql','utf8'));
  await db.exec("insert into public.atlas_admins values ('"+admin+"')");
  const publish=`insert into atlas_builds(slug,build,summary,published) values ('demo','{"name":"Demo","gear":[null,null,null,null,null,null,null]}','',true) returning *`;
  const remove=async()=> (await db.query("delete from atlas_builds where slug='demo' returning slug")).rows.length;
  const visible=async()=> (await db.query("select * from atlas_builds where slug='demo'")).rows.length;
  async function login(id){
   await db.exec('reset role;set role '+(id?'authenticated':'anon'));
   if(id)await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  }
  await login(other);
  await assert.rejects(db.query(publish),/row-level security/);
  await assert.rejects(db.query("insert into atlas_admins values ('"+other+"')"),/permission denied/);
  await login(admin);
  await db.query(publish);
  await login();
  assert.equal(await visible(),1);
  await assert.rejects(remove(),/permission denied/);
  await assert.rejects(db.query("update atlas_builds set published=false"),/permission denied/);
  await login(other);
  assert.equal(await remove(),0);
  assert.equal((await db.query('update atlas_builds set published=false returning *')).rows.length,0);
  await login(admin);
  await db.exec("update atlas_builds set published=false");
  assert.equal(await visible(),1);
  await login(other);assert.equal(await visible(),0);
  await login();assert.equal(await visible(),0);
  await login(admin);await db.exec("update atlas_builds set published=true");
  await login();assert.equal(await visible(),1);
  await login(admin);assert.equal(await remove(),1);assert.equal(await visible(),0);
  console.log('Postgres access policies passed for anonymous, non-admin and admin roles.');
 }finally{await db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
