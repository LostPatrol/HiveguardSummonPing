# Hiveguard Summon Ping / 巢主召唤物整体高亮

![Ping the Hiveguard to outline its living Sentinels](docs/cover.png)

Ping a Dreadnought Hiveguard or one of its Glyphid Sentinels with the Laser Pointer to highlight all surviving summons in that group. The extra outlines disappear when the ping expires.

The host must install the mod. Anyone can ping, but only players with the mod see the group outlines. Import `HiveguardSummonPing-v1.1.0.zip` into MINT and disable older versions.

用激光指示器标记巢主无畏异虫或它召唤的任意一只哨卫，即可高亮这只巢主当前存活的全部召唤物。没有召唤物时，标记巢主只会显示原版描边。标记到期后，额外描边随之消失。

## 安装

用 MINT 导入 `HiveguardSummonPing-v1.1.0.zip`，升级时停用旧版。房主独装时，任何队员都可以触发整组高亮，只有房主能看到。客机也想看到整组时，请和房主安装相同版本。无需安装 JS、DLL 或 Custom Difficulty。

## 兼容范围

只处理巢主控制器登记的敌人。标记召唤物不会额外点亮巢主本体、普通同类敌人或其他巢主的召唤物。替换敌人需支持原版标记、生命组件和网格描边。其他 Mod 若销毁原对象再另刷敌人，须由其自行维护原版归属。

## 开发

使用 UE 4.27.2 和 PowerShell 7.4。在 DRGModDev 根目录执行

    ./tools/DRGTestKit/With-Resources.ps1 -Names project-HiveguardSummonPing -Maintain -Work { ./HiveguardSummonPing/scripts/Build-Pak.ps1 }
    ./tools/DRGTestKit/Start-Test.ps1 -Project HiveguardSummonPing -Scenario HiveguardSummonPing/tests/switch.json -Mode Full,Full

描边管理和蓝图生成工具沿用 [Scalebramble Group Ping](https://github.com/LostPatrol/ScalebrambleGroupPing)。本项目采用 MIT 许可，游戏资产归原权利人所有。
