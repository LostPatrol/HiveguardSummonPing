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
   const state={stage,alive:list.length,lit:list.filter(lit).length,phase:get(boss,'HeavyTankState'),
    relay:actors('InitCave_C').map(x=>({n:name(x),local:attempt(()=>call(x,'HasAuthority')),count:attempt(()=>get(x,'Highlighted').length)})),
    marks:actors('LaserPointerMarker').map(x=>name(get(x,'LookAtActor')))};
   log('view',state);
   return state;
 });
 }
 await sync('boss');
 guard(()=>{if(host&&!living().length&&call(call(boss,'GetController'),'CanSpawnSentinels'))call(call(boss,'GetController'),'SpawnEnemies')});
 await until(()=>living().length===4,'four members',22000);

 const a=guard(()=>living());
 await sync('groupA');
 if(host)guard(()=>{
   for(const x of [...a,boss])call(call(x,'GetController'),'PauseLogic');
   const second=spawn(ctx.peer,load('/Game/Enemies/Spider/TankBoss/BossHeavy/ENE_Spider_Boss_Heavy.ENE_Spider_Boss_Heavy_C'),{X:2400,Y:500,Z:230});
   const ai=call(second,'GetController');
   if(call(ai,'CanSpawnSentinels'))call(ai,'SpawnEnemies');
 });
 await until(()=>living().length===8,'both groups',25000);
 const b=guard(()=>living().filter(x=>!a.some(y=>name(x)===name(y))));
 await sync('groupB');
 if(host)guard(()=>{
   for(const x of actors('ENE_Spider_Boss_Heavy_C')){
     call(call(x,'GetController'),'PauseLogic');
     teleport(x,{X:3800,Y:0,Z:200});
   }
   for(const [i,x] of [...a,...b].entries()){
     call(call(x,'GetController'),'PauseLogic');
     teleport(x,{X:500+250*(i%2),Y:(i-3.5)*275,Z:130});
   }
 });
 await sync('position');
 await wait(1300);
 const laser=await until(()=>actors('LaserPointerItem').find(x=>['GetInstigator','GetOwner'].some(k=>name(call(x,k))===name(ctx.peer.pawn))),'laser',12000);
 for(const key of ['A','B']){
   guard(()=>{
     const cam=get(ctx.peer.pc,'PlayerCameraManager');
     call(ctx.peer.pc,'SetControlRotation',call(math,'FindLookAtRotation',call(cam,'GetCameraLocation'),{X:500,Y:0,Z:90}));
     const x=(key==='A'?a:b)[0];
     if(host)call(laser,'ServerPlaceMarker',pos(x),{X:0,Y:0,Z:1},x,meshes(x)[0],null,0);
   });
   await sync('ping'+key);
   await wait(1500);
   const counts=guard(()=>[a.filter(lit).length,b.filter(lit).length]);
   log('swap',{key,counts});
   await windowEvent({op:'screen',name:'group'+key});
   assert(counts.join() === (key==='A'?'4,0':'0,4'),'only '+key,counts);
   await sync('verified'+key);
 }
}
