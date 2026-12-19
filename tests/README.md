# 实机回归

从工作区根目录使用 DRGTestKit 的双端 Full 沙盒。测试场有无敌玩家，使用游戏自身的 ServerPlaceMarker。仅测试驱动使用 JS。

- stock.json 由客机标记，检查 4 只哨卫、死亡、标记自然到期和最后死亡后双方的 HeavyTankState。
- switch.json 双端同装，由房主依次标记两只巢主、两组各一个成员、第一只巢主。清空第二组后再次标记第二只巢主，检查只保留本体轮廓。检查标记任意成员时所属巢主与同组成员一起亮起、切回本体不丢描边、空组和标记到期后的清理。暂停 AI 并尝试排列以便拍摄。host-only.json 用同一流程，客机不装本 Mod 并由客机发起标记。
- cd.json 需另备 mod.io 文件 3179770 中的 customdifficulty.pak。在测试进程内调用 CD_UI 的 Clone Enemy Descriptor，把普通战士的描述符复制到哨卫描述符。两只巢主分别召唤四只战士，另刷一只未登记战士。暂时保护战士免受伤害，在指定死亡前解除。覆盖 CD1 函数和原版召唤回调，未操作 CD1 配置界面。

    ./tools/DRGTestKit/Start-Test.ps1 -Project HiveguardSummonPing -Scenario HiveguardSummonPing/tests/cd.json -HostPak $cdPak -GuestPak $cdPak -Mode Full,Full -Baseline

## Steam 27475788 换怪配置

[深渊复仇者](cd1/Nemesis.json) 和 [精英三颚](cd1/EliteTriJaw.json) 是两个独立的 CD1 测试配置。共用测试名称 SummonTest，分别试用。若已有难度，只合并 EnemyDescriptors 下的 ED_Spider_Tank_HeavySpawn 设置。玩家包不包含这些配置。

在巢主出现前由房主加载。标记一只召唤物，两端核对同一批成员。另刷一只普通同类作为对照。三颚必须在生成时设置 Elite，在两端逐只确认 IsElite。死亡回调后检查剩余成员，等原版标记到期后清空余下召唤物，确认 HeavyTankState 进入 1。
