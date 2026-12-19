# Hiveguard Summon Ping 1.2.0

Windows / UE 4.27.2，纯 Pak，双方要看整组需双端同装。入口 /Game/HiveguardSummonPing/InitCave。房主每 0.1 秒核对 LaserPointerMarker.LookAtActor、CurrentOutline 和 AIC_Spider_Boss_Heavy_C.SpawnedEnemies，只复制命中组的并集 Highlighted。各端用 IsAlive 和自有模板记录维护额外描边。MINT 在客机还会生成一个无数据本地入口，写名单必须保留 IsServer 判断。不能仅判断 HasAuthority。

编辑器用 AAIController 在原路径生成控制器声明，通过 K2_GetPawn 比对巢主本体，未命中再检查成员。控制器声明仅供编译，禁止装入玩家包。SpawnedEnemies 为非复制 TSet<AFSDPawn*>。原版死亡回调从集合删除，清空后 HeavyTankState 由 0 转 1，三个弱点破坏后转 2。换怪须保留原版回调和可描边的 Pawn。

27475788 和 27284476 六个相关资产哈希一致。1.2.0 在 27475788 沙盒已验双端同装、房主独装的双巢主切换与空组。两个入口均把控制器的 Pawn 与存活召唤物纳入同一名单。双端同装已验客机标记 CD1 精英三颚同时点亮巢主，死亡和到期正常。1.0.0 在两版均已验双端 Full 沙盒。27475788 已验证原版、深渊复仇者和精英三颚，见 tests/cd1。精英要在 CD1 生成回调生效，事后追加组件实测 IsElite 为假。27475788 房主独装已验本机双端收集虫蛋与沙盒。任一方 Ping，房主 4/4，未装客机 1/4。无探针客机另验加入及房主标记后连接。未验客机独装、异版、晚加入、Steam 广域网或完全替换召唤逻辑的 Mod。

[1.2.0](docs/MODIO.md) 已发布至 [GitHub](https://github.com/LostPatrol/HiveguardSummonPing/releases/tag/v1.2.0) 和 [mod.io](https://mod.io/g/drg/m/hiveguard-summon-ping)（6605912，文件 8635500）。 封面用 1.2.0 同机位补拍的哨卫修正脚部抠图，沿用 1.1.0 巢主、标题和两张图库实拍。ZIP 校验值见 dist/SHA256SUMS-v1.2.0.txt。房主同步名单，不选 Auto-Verified。申请 Verified，Optional。
