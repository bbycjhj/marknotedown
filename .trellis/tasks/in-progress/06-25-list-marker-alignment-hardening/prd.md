# 列表 marker 对齐治理（避免样式重造轮子）

## Goal

稳定修复有序/无序列表 marker 与文本的对齐问题，并建立可维护方案，避免继续积累与 Milkdown 内部 DOM 强耦合的 CSS 特判。

## Why New Task

上一任务已交付可配置排版，但列表对齐在不同排版参数和层级下仍有反复。继续叠加经验值会让维护成本快速上升，属于“重复造轮子”风险。

## Scope

- 列表 marker 对齐（有序/无序/嵌套）
- marker 到正文横向间距
- 不改动颜色主题与非列表排版

## Strategy

1. 先调研 Milkdown `list-item-block` 可配置点（`renderLabel` 等）是否可替代一部分 CSS Hack。
2. 将当前样式收敛为“最小覆盖集”，删除多余特判。
3. 固化一组视觉回归样例（均衡/宽松 + 中英文 + 嵌套）验证。

## Acceptance Criteria

- 均衡/宽松两档下：有序与无序列表 marker 与正文首行光学对齐。
- 一级与二级列表均无明显漂移。
- marker 到正文间距符合主流 Markdown 编辑器观感（紧凑但可读）。
- `crepe-sticky-theme.css` 中列表相关规则数量明显收敛（有注释说明“为何需要”）。
