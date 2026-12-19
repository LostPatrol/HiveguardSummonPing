# Hiveguard Summon Ping 1.0.0

Windows / UE 4.27.2，纯 Pak，双方要看整组需双端同装。入口 /Game/HiveguardSummonPing/InitCave。房主每 0.1 秒核对 LaserPointerMarker.LookAtActor、CurrentOutline 和 AIC_Spider_Boss_Heavy_C.SpawnedEnemies，只复制命中组的并集 Highlighted。各端用 IsAlive 和自有模板记录维护额外描边。MINT 在客机还会生成一个无数据本地入口，写名单必须保留 IsServer 判断。不能仅判断 HasAuthority。

控制器声明在编辑器以原路径生成，禁止装入玩家包。SpawnedEnemies 为非复制 TSet<AFSDPawn*>。原版死亡回调从集合删除，清空后 HeavyTankState 由 0 转 1，三个弱点破坏后转 2。换怪须保留原版回调和可描边的 Pawn。

27475788 和 27284476 六个相关资产哈希一致。两版均已验双端 Full 沙盒。27475788 已验证原版、深渊复仇者和精英三颚，见 tests/cd1。精英要在 CD1 生成回调生效，事后追加组件实测 IsElite 为假。27475788 房主独装已验本机双端收集虫蛋与沙盒。任一方 Ping，房主 4/4，未装客机 1/4。无探针客机另验加入及房主标记后连接。未验客机独装、异版、晚加入、Steam 广域网或完全替换召唤逻辑的 Mod。
