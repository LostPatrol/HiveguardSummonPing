async function scenario(ctx){
 const boss=await until(()=>actors('ENE_Spider_Boss_Heavy_C')[0],'boss',12000);
 const kind='ENE_Spider_Boss_HeavySpawn_C';
 function isAlive(x){
   const health=call(x,'GetHealthComponent');
   return name(health)&&call(health,'IsAlive');
 }
 const living=()=>actors(kind).filter(x=>isAlive(x));
 const meshClass=StaticFindObject('/Script/Engine.MeshComponent');
 const meshes=x=>Array.from(call(x,'K2_GetComponentsByClass',meshClass)||[]).filter(m=>name(m)&&call(m,'IsVisible'));
 const lit=x=>meshes(x).some(m=>get(m,'bRenderCustomDepth')&&get(m,'CustomDepthStencilValue')===253);
 function snapshot(stage){return guard(()=>{
   const list=living();
   const state={bossLit:lit(boss),stage,alive:list.length,lit:list.filter(lit).length,phase:get(boss,'HeavyTankState'),
    relay:actors('InitCave_C').map(x=>({n:name(x),local:attempt(()=>call(x,'HasAuthority')),count:attempt(()=>get(x,'Highlighted').length)})),
    marks:actors('LaserPointerMarker').map(x=>name(get(x,'LookAtActor')))};
   log('view',state);
   return state;
 });
 }
 await sync('boss');
 guard(()=>{if(host&&!living().length&&call(call(boss,'GetController'),'CanSpawnSentinels'))call(call(boss,'GetController'),'SpawnEnemies')});
 await until(()=>living().length===4,'four members',22000);
 await wait(900);
 const initial=snapshot('before');
 assert(initial.lit===0,'initial clear',initial);
 await sync('start');
 if(!host){
   const laser=await until(()=>actors('LaserPointerItem').find(x=>['GetInstigator','GetOwner'].some(k=>name(call(x,k))===name(ctx.peer.pawn))),'laser',12000);
   guard(()=>{const x=living()[0];
   call(laser,'ServerPlaceMarker',pos(x),{X:0,Y:0,Z:1},x,meshes(x)[0],null,0);});
 }
 await sync('ping');
 await wait(1200);
 const marked=snapshot('ping');
 await sync('captured');
 if(host){
   guard(()=>{const targets=actors('LaserPointerMarker').map(x=>name(get(x,'LookAtActor')));
   const victim=living().find(x=>!targets.includes(name(x)));
   call(call(victim,'GetHealthComponent'),'Kill',ctx.peer.pawn);});
 }
 await wait(1200);
 const partial=snapshot('death');
 await sync('death');
 await until(()=>!lit(boss)&&living().every(x=>!lit(x)),'expiry',30000);
 const clear=snapshot('expiry');
 await sync('clear');
 if(host)guard(()=>{for(const x of living())call(call(x,'GetHealthComponent'),'Kill',ctx.peer.pawn)});
 await wait(1600);
 const end=snapshot('end');
 assert(marked.bossLit&&partial.bossLit&&!clear.bossLit,'owner follows group',marked);
 assert(marked.lit===4&&marked.alive===4,'whole group',marked);
 assert(partial.lit===3&&partial.alive===3&&partial.phase===0,'remaining',partial);
 assert(clear.alive===3&&clear.lit===0,'expiry',clear);
 assert(end.alive===0&&end.phase===1,'weakpoints',end);
}
