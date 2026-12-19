# Hiveguard Summon Ping / 巢主召唤物整体高亮

用激光指示器标记一只巢主召唤的哨卫，同组存活成员会一起高亮。换怪后仍按巢主实际登记的成员分组。标记到期后，额外描边随之消失。

## 安装

房主和客机都用 MINT 导入 [1.0.0 原型](dist/HiveguardSummonPing-v1.0.0.zip)，启用相同版本。客机独装无法获取名单。无需安装 JS、DLL 或 Custom Difficulty。

## 兼容范围

只处理巢主控制器登记的敌人。普通同类敌人、巢主本体和其他巢主的召唤物不会随之高亮。替换敌人需支持原版标记、生命组件和网格描边。其他 Mod 若销毁原对象再另刷敌人，须由其自行维护原版归属。

## 开发

使用 UE 4.27.2 和 PowerShell 7.4。在 DRGModDev 根目录执行

    ./tools/DRGTestKit/With-Resources.ps1 -Names project-HiveguardSummonPing -Maintain -Work { ./HiveguardSummonPing/scripts/Build-Pak.ps1 }
    ./tools/DRGTestKit/Start-Test.ps1 -Project HiveguardSummonPing -Scenario HiveguardSummonPing/tests/stock.json -Mode Full,Full -Baseline

描边管理和蓝图生成工具沿用 [Scalebramble Group Ping](https://github.com/LostPatrol/ScalebrambleGroupPing)。本项目采用 MIT 许可，游戏资产归原权利人所有。
