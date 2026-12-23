import assert from 'node:assert/strict'
let handler,mode='ok'
globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'https://mock.invalid':k},serve:f=>handler=f}
globalThis.fetch=async(url,opts)=>{
 const arg=JSON.parse(opts.body)
 if(url.endsWith('roads_login_address')){
  assert.equal(opts.headers.apikey,'SUPABASE_SERVICE_ROLE_KEY')
  assert.equal(arg.nick,'Зоря');assert.equal(arg.bucket_hash.length,64)
  assert(!arg.password)
  return Response.json(mode==='limit'?'limited':mode==='missing'?null:'internal@example.invalid')
 }
 assert.equal(opts.headers.apikey,'SUPABASE_ANON_KEY')
 assert.equal(arg.password,'only-example')
 if(mode==='wrong')return Response.json({},{status:400})
 return Response.json({access_token:'only-test',refresh_token:'renew-test',expires_at:123,user:{email:arg.email}})
}
await import('./index.ts')
const call=()=>handler(new Request('https://mock.invalid',{method:'POST',body:JSON.stringify({name:'Зоря',password:'only-example'})}))
const result=await (await call()).json()
assert.equal(result.access_token,'only-test');assert(!result.user)
for(const [key,status] of [['wrong',401],['missing',401],['limit',429]]){
 mode=key;const r=await call();assert.equal(r.status,status);assert.deepEqual(await r.json(),{})
}
console.log('PASS nickname login, private lookup, quota, generic errors')
