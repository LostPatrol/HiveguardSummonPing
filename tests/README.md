# 实机回归

从工作区根目录使用 DRGTestKit 的双端 Full 沙盒。测试场有无敌玩家，使用游戏自身的 ServerPlaceMarker。仅测试驱动使用 JS。

- stock.json 由客机标记，检查 4 只哨卫、死亡、标记自然到期和最后死亡后双方的 HeavyTankState。
- switch.json 由房主分别指示两组中的一只。暂停 AI 并按组排列以便拍摄，检查两端 4/0 到 0/4。
- cd.json 需另备 mod.io 文件 3179770 中的 customdifficulty.pak。在测试进程内调用 CD_UI 的 Clone Enemy Descriptor，把普通战士的描述符复制到哨卫描述符。两只巢主分别召唤四只战士，另刷一只未登记战士。暂时保护战士免受伤害，在指定死亡前解除。覆盖 CD1 函数和原版召唤回调，未操作 CD1 配置界面。

    ./tools/DRGTestKit/Start-Test.ps1 -Project HiveguardSummonPing -Scenario HiveguardSummonPing/tests/cd.json -HostPak $cdPak -GuestPak $cdPak -Mode Full,Full -Baseline
