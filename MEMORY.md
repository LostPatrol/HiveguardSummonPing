# Hiveguard Summon Ping 1.0.0

Windows / UE 4.27.2，纯 Pak 双端同装。入口 /Game/HiveguardSummonPing/InitCave。房主每 0.1 秒核对 LaserPointerMarker.LookAtActor、CurrentOutline 和 AIC_Spider_Boss_Heavy_C.SpawnedEnemies，只复制命中组的并集 Highlighted。各端用 IsAlive 和自有模板记录维护额外描边。MINT 在客机还会生成一个无数据本地入口，写名单必须保留 IsServer 判断。不能仅判断 HasAuthority。

控制器声明在编辑器以原路径生成，禁止装入玩家包。SpawnedEnemies 为非复制 TSet<AFSDPawn*>。原版死亡回调从集合删除，清空后 HeavyTankState 由 0 转 1，三个弱点破坏后转 2。换怪须保留原版回调和可描边的 Pawn。

27475788 和 27284476 六个相关资产哈希一致。双端 Full 沙盒仅验 27284476，见 tests/README.md。未验单端混装、异版、晚加入、Steam 广域网或完全替换召唤逻辑的 Mod。
