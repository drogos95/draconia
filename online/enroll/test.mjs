import assert from 'node:assert/strict'
let handler,accepted=true,created
globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'https://mock.invalid':'test-only'},serve:f=>handler=f}
globalThis.fetch=async(url,opts)=>{
 const data=JSON.parse(opts.body)
 if(url.endsWith('/roads_quota')){assert.equal(data.tag_hash.length,64);return Response.json(accepted)}
 assert(url.endsWith('/auth/v1/admin/users'))
 created=data
 return Response.json({id:'unused'})
}
await import('./index.ts')
const invoke=data=>handler(new Request('https://mock.invalid',{method:'POST',body:JSON.stringify(data)}))
const password='Example-Only-123'
assert.equal((await invoke({password:'short'})).status,400)
assert.equal((await invoke({password,email:'example@example.invalid'})).status,400)
assert.equal(created,undefined)
const result=await (await invoke({password})).json()
assert.match(result.id,/^[0-9a-f]{16}$/)
assert.deepEqual(created,{email:'hero-'+result.id+'@player.draconia.invalid',password,email_confirm:true})
accepted=false;assert.equal((await invoke({password})).status,429)
console.log('PASS enrollment handler: generated alias only, input bounds, quota')
