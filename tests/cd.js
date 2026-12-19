async function scenario(ctx){
 // Call CD1's supplied clone function, leaving the stock spawning callback intact.
 if(host)guard(()=>{
   const path='/Game/_AssemblyStorm/CustomDifficulty/CD_UI';
   load(path+'.CD_UI_C');
   const ui=StaticFindObject(path+'.Default__CD_UI_C');
   const source=load('/Game/Enemies/Spider/Grunt/ED_Spider_Grunt.ED_Spider_Grunt','EnemyDescriptor');
   const target=load('/Game/Enemies/Spider/TankBoss/BossHeavy/ED_Spider_Tank_HeavySpawn.ED_Spider_Tank_HeavySpawn','EnemyDescriptor');
   assert(name(ui)&&name(source)&&name(target),'CD1 descriptor inputs',[name(ui),name(source),name(target)]);
   call(ui,'Clone Enemy Descriptor',source,target);
 });
 await sync('clone');
 if(host) spawn(ctx.peer,load(asset('Grunt')),{X:600,Y:300,Z:180});
 await until(()=>actors('ENE_Spider_Grunt_Normal_C').length===1,'unrelated grunt',8000);
 const wild=actors('ENE_Spider_Grunt_Normal_C')[0];
 await sync('wild');
 if(host)spawn(ctx.peer,load('/Game/Enemies/Spider/TankBoss/BossHeavy/ENE_Spider_Boss_Heavy.ENE_Spider_Boss_Heavy_C'),{X:1300,Y:0,Z:250});
 const boss=await until(()=>actors('ENE_Spider_Boss_Heavy_C')[0],'boss',12000);
 const kind='ENE_Spider_Grunt_Normal_C';
 let other=[];
 function isAlive(x){
   const health=call(x,'GetHealthComponent');
   return name(health)&&call(health,'IsAlive');
 }
 const living=()=>actors(kind).filter(x=>name(x)!==name(wild)&&!other.some(y=>name(y)===name(x))&&isAlive(x));
 const meshClass=StaticFindObject('/Script/Engine.MeshComponent');
 const meshes=x=>Array.from(call(x,'K2_GetComponentsByClass',meshClass)||[]).filter(m=>name(m)&&call(m,'IsVisible'));
 const lit=x=>meshes(x).some(m=>get(m,'bRenderCustomDepth')&&get(m,'CustomDepthStencilValue')===253);
 function snapshot(stage){return guard(()=>{
   const list=living();
   const state={bossLit:lit(boss),other:other.filter(lit).length,wild:lit(wild),stage,alive:list.length,lit:list.filter(lit).length,phase:get(boss,'HeavyTankState'),
    relay:actors('InitCave_C').map(x=>({n:name(x),local:attempt(()=>call(x,'HasAuthority')),count:attempt(()=>get(x,'Highlighted').length)})),
    marks:actors('LaserPointerMarker').map(x=>name(get(x,'LookAtActor')))};
   log('view',state);
   return state;
 });
 }
 await sync('boss');
 guard(()=>{if(host&&!living().length&&call(call(boss,'GetController'),'CanSpawnSentinels'))call(call(boss,'GetController'),'SpawnEnemies')});
 await until(()=>living().length===4,'four members',22000);
 // Keep incidental area damage from killing the control group before the expiry check.
 function allowDamage(x,on){call(call(x,'GetHealthComponent'),'SetCanTakeDamage',on)}
 if(host)guard(()=>{for(const x of actors(kind))allowDamage(x,false)});
 const first=guard(()=>living().map(name));
 await sync('first');
 if(host)guard(()=>spawn(ctx.peer,load('/Game/Enemies/Spider/TankBoss/BossHeavy/ENE_Spider_Boss_Heavy.ENE_Spider_Boss_Heavy_C'),{X:-1300,Y:300,Z:250}));
 await until(()=>actors('ENE_Spider_Boss_Heavy_C').length===2,'second boss',9000);
 if(host)guard(()=>{
   const second=actors('ENE_Spider_Boss_Heavy_C').find(x=>name(x)!==name(boss));
   const ctl=call(second,'GetController');
   if(call(ctl,'CanSpawnSentinels'))call(ctl,'SpawnEnemies');
 });
 await until(()=>living().length===8,'two groups',25000);
 other=guard(()=>living().filter(x=>!first.includes(name(x))));
 if(host)guard(()=>{for(const x of other)allowDamage(x,false)});
 assert(other.length===4,'second group size',other.length);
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
   allowDamage(victim,true);
   call(call(victim,'GetHealthComponent'),'Kill',ctx.peer.pawn);});
 }
 await wait(1200);
 const partial=snapshot('death');
 await sync('death');
 await until(()=>!lit(boss)&&living().every(x=>!lit(x)),'expiry',30000);
 const clear=snapshot('expiry');
 await sync('clear');
 if(host)guard(()=>{for(const x of living()){allowDamage(x,true);call(call(x,'GetHealthComponent'),'Kill',ctx.peer.pawn)}});
 await wait(1600);
 const end=snapshot('end');
 assert(guard(()=>other.every(isAlive)&&isAlive(wild)),'controls remain alive',other.length);
 assert(!marked.other&&!partial.other,'second group excluded',marked.other);
 assert(!marked.wild&&!partial.wild,'unrelated excluded',marked.wild);
 assert(marked.bossLit&&partial.bossLit&&!clear.bossLit,'owner follows group',marked);
 assert(marked.lit===4&&marked.alive===4,'whole group',marked);
 assert(partial.lit===3&&partial.alive===3&&partial.phase===0,'remaining',partial);
 assert(clear.alive===3&&clear.lit===0,'expiry',clear);
 assert(end.alive===0&&end.phase===1,'weakpoints',end);
}
