# 列表 marker 对齐治理（避免样式重造轮子）

## Goal

稳定修复有序/无序列表 marker 与正文首行的对齐问题，并建立可维护方案，避免继续堆积依赖 Milkdown 内部 DOM 的 CSS 特判。

## What I already know

- 当前列表在不同排版档位（均衡/宽松）下出现 marker 与正文错位。
- 已有修复过度依赖多个 magic number，存在再次漂移风险。
- 用户明确希望“参考常见 Markdown 编辑器做法”，并担心重造轮子。

## Requirements (evolving)

- 有序列表与无序列表在一级、二级层级都保持稳定对齐。
- marker 与正文横向间距要紧凑但可读。
- 方案应优先复用 Milkdown 现有能力，降低深层 CSS 特判数量。

## Acceptance Criteria (evolving)

- [ ] 均衡/宽松档位下，有序与无序列表 marker 与正文首行对齐。
- [ ] 一级与二级列表无明显错位。
- [ ] marker 到正文间距符合主流编辑器观感。
- [ ] `pnpm run type-check` 通过。

## Out of Scope

- 颜色主题改造
- 非列表相关排版系统重构

## Technical Notes

- Active task path: `.trellis/tasks/06-25-list-marker-alignment-hardening/`
- Related code: `src/lib/milkdown/crepe-sticky-theme.css`
