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
 const second=await until(()=>actors('ENE_Spider_Boss_Heavy_C').find(x=>name(x)!==name(boss)),'second boss');
 const installed=host||!!cfg.install.Guest?.package;
 const sender=cfg.install.Guest?.package?'Host':'Guest';
 async function ping(key,target,expected){
   if(role===sender)guard(()=>{
     call(laser,'ServerPlaceMarker',pos(target),{X:0,Y:0,Z:1},target,meshes(target)[0],null,0);
   });
   await sync('ping'+key);
   await wait(1500);
   const counts=guard(()=>[lit(boss),lit(second),a.filter(lit).length,b.filter(x=>isAlive(x)&&lit(x)).length]);
   log('swap',{key,counts,sender,installed});
   await wait(100);
   await windowEvent({op:'screen',name:'group'+key});
   assert(counts.join()===expected.join(),'only '+key,counts);
   await sync('verified'+key);
 }
 const n=installed?4:0;
 await ping('BossA',boss,[true,false,n,0]);
 await ping('BossB',second,[false,true,0,n]);
 await ping('MemberA',a[0],[installed,false,installed?4:1,0]);
 await ping('MemberB',b[0],[false,installed,0,installed?4:1]);
 await ping('ReturnB',second,[false,true,0,n]);
 await ping('ReturnA',boss,[true,false,n,0]);
 if(host){
   for(const x of b){
     guard(()=>call(call(x,'GetHealthComponent'),'Kill',ctx.peer.pawn));
     await wait(200);
   }
 }
 await until(()=>get(second,'HeavyTankState')===1,'second group cleared',12000);
 await sync('empty');
 await ping('EmptyB',second,[false,true,0,0]);
 await until(()=>!lit(boss)&&!lit(second)&&a.every(x=>!lit(x)),'expiry',35000);
 assert(guard(()=>team(ctx.peer).length===2&&a.every(isAlive)),'connected with A alive',role);
}
