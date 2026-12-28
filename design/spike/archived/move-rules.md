# Spike: 规则搬进 `.claude/rules/`

Status: decided

> 回答 #162。做法跟着 mars-workbench 已定的 [`shared-harness.md`](https://github.com/Marsuu1994/mars-workbench/blob/main/design/spike/shared-harness.md)，这是它的第 3 步。
>
> 语言：叙述用中文；文件名、标题和原文引用保持英文，和仓库一一对应。

## 一分钟版

- **目标**：每个 session 通用的规则都放进 `.claude/rules/`，不再堆在 `AGENTS.md` 和各个 README 里。
- **搬完以后**：`AGENTS.md` 从 3,021 词降到约 450 词，只讲这个站点是什么、怎么跑，再加一张规则索引。
- **不改规则的意思**：脚本逐块比对搬家前后的文字。只有 › 会改的句子 里的几句会变。
- **和 #162 的清单有四处不同**，原因在 › 五道题。

## 已定（Decision）

Mars 的原话："ok按你推荐的走"。五题都选 a：

1. **`AGENTS.md`**：通用的部分全搬走。
2. **UI Workflow 和 Subagents**：每个 session 都加载。
3. **代码规则和测试规则**：各分成共享和站点两份。
4. **mockup、spike、review 的规则**：一起搬。
5. **Component placement**：放 `site-code.md`，一个字不改，画图那句也留。

## 为什么要做

- **`AGENTS.md` 是一大坨。** 每个 session 都整篇加载，不管这次用不用得到。
- **通用的和站点的混在一起。** `mars-harness` 按文件共享：一个文件要么整个共享，要么整个留在项目里。混着的文件没法共享。
- **种类规则靠记性。** 写测试前要读 `test/README.md`，现在全靠 session 记得去看索引表。

## 两条判断标准

1. **换一个项目，这条还成立吗？** 成立的放共享文件，不成立的放站点自己的文件。这是 `shared-harness.md` 定的标准。
2. **打开文件之前就要知道吗？**
   - 要的，每个 session 都加载，文件头不写 `paths:`。例如先开 spike 还是直接写代码。
   - 不要的，碰到那种文件才加载，文件头写 `paths:`。例如变量怎么起名。

## 搬到哪

词数用 `scripts/docBudgets.mts` 数。「共享」指以后进 `mars-harness`。

### 每个 session 都加载

| 新文件 | 从 `AGENTS.md` 搬来 | 词数 | 归谁 |
| --- | --- | --- | --- |
| `owner.md` | Talking with the owner | 178 | 共享 |
| `issues-and-prs.md` | Issues；Version Control 整节 | 882 | 共享 |
| `workflow.md` | Spike first；Subagents；UI Workflow | 594 | 共享 |

### 碰到对应文件才加载

| 新文件 | 搬来的内容 | 词数 | `paths:` | 归谁 |
| --- | --- | --- | --- | --- |
| `code-style.md` | Coding Conventions 的 General、Enums，JSX 的前两条 | 约 360 | 所有 `.ts`、`.tsx`、`.mts`、`.mjs`、`.css` | 共享 |
| `site-code.md` | Page structure、Styling、Themes、Tooling，JSX 的英文文案那条 | 约 440 | 同上 | 站点 |
| `adding-a-rule.md` | Adding a rule | 122 | 所有 `.md`、`scripts/**`、`eslint.config.mjs` | 共享 |
| `specs.md` | `design/specs/README.md` 整篇 | 2,670 | `design/specs/**` | 共享 |
| `tests.md` | `test/README.md` 的 Which layer、Every test、Copy、Spec IDs | 854 | 测试文件、`e2e/**`、`test/**` | 共享 |
| `site-tests.md` | `test/README.md` 的三层表、Displayed objects、Unit、Component、e2e、Wide desktop | 约 1,000 | 同上 | 站点 |
| `mockups.md` | `design/README.md › Mockups` | 633 | `design/mockup/**` | 共享 |
| `spikes.md` | `design/spike/README.md` 整篇 | 362 | `design/spike/**` | 共享 |
| `reviews.md` | `reviews/AGENTS.md` 整篇 | 475 | `reviews/**` | 共享 |

### 留在原地

- **`AGENTS.md`**：Project Overview、Tech Stack、Project Structure、Session start、Where the rules live、Documentation Style、Commands。
- **`test/README.md`**：只剩这个文件夹的地图，也就是测试 helper 的清单和 Commands。
- **`design/README.md`**：只剩「哪个文件夹放什么」那张表。
- **站点自己的文档**：`design/design-language/`、drawings 的 README、`scripts/README.md`。它们讲的是这个站点，不是 session 怎么干活。
- **Principles**：`shared-harness.md` 说它要共享，但它和站点的颜色、字体在同一个文件里。拆它留给第 4 步，那一步本来就要改字。

## 五道题

都已回答，答案在 › 已定（Decision）。

### 1. `AGENTS.md` 里通用的部分，搬多少

`#162` 让 Issues、Spike first 和 Version Control 的大部分留在 `AGENTS.md`。`shared-harness.md` 说搬完以后它「只剩项目自己的内容和一些索引」。两边对不上。

- **a. 全搬（推荐）**：符合 `shared-harness.md`。`AGENTS.md` 约 450 词，不用共享，也就不用同步。
- **b. 按 `#162` 搬**：改动小一些。但 issue、分支名、推送这些通用规则还在 `AGENTS.md` 里，第 4 步要再搬一次。

### 2. UI Workflow 和 Subagents 什么时候加载

`#162` 让它们碰到文件才加载：UI Workflow 看 mockup、spec 和组件，Subagents 看 `.claude/**` 和 `.md`。

- **a. 每个 session 都加载（推荐）**：这两节讲「走哪条流程」，要在打开文件之前知道。
  - 例子：session 只改了代码和测试，没碰 `.md`。按 `#162` 它读不到「推送前要跑 `implement-spec-reviewer`」。
  - 代价：不做 UI 的 session 也多读 530 词，和现在一样。
- **b. 按 `#162`**：开头省 530 词，但会出现上面这种漏读。

### 3. 代码和测试的规则，要不要分成共享和站点两份

- **a. 分两份（推荐）**：`code-style.md` 和 `tests.md` 以后整个文件拷走，`site-code.md` 和 `site-tests.md` 留下。代价是多两个文件，写代码时两份一起加载。
- **b. 各放一份**：文件少。但第 4 步建 `mars-harness` 时要再拆一次。

### 4. mockup、spike、review 的规则要不要一起搬

`#162` 只写了 spec 和 test。

- **a. 一起搬（推荐）**：「规则在哪」只剩一个答案，碰到文件时也会自动加载。
  - 代价：在 GitHub 上点进 `design/spike/`，不再直接看到写法说明。
  - `reviews/README.md` 是给人看的，留下。
- **b. 只搬 spec 和 test**：这次少动三处。mockup 的规则和站点的文件夹表混在一个文件里，第 4 步还是要拆。

### 5. Component placement 放哪，画图那句留不留

这是 `#162` 留下的两个摆放问题。

- **a. 放 `site-code.md`，一个字不改（推荐）**：session 碰到组件时会自动读到。
  - 画图那句也留："A drawing draws the site's own content, so every drawing lives in `site/drawings/`, whatever it imports."
  - 它是「按 import 决定放哪」的例外。drawings README 的开头说的是文件夹里有什么，两句不算重复。
- **b. 新建 `src/components/README.md`**：人逛文件夹时看得到，但 session 要自己记得去读。
- **c. 放 `site-code.md`，删掉画图那句**：只留 drawings README 的开头。代价是读放置规则的人看不到这个例外。

## 会改的句子

按上面的推荐列。最后的写法以 PR 为准，PR 描述会逐句列出 Now 和 After。

| 在哪 | 为什么要改 | 改成 |
| --- | --- | --- |
| `AGENTS.md` 开头 | 说自己是 "The shared rulebook" | 说自己讲站点是什么，规则在 `.claude/rules/` |
| `AGENTS.md › Where the rules live` | 说规则 "lives with that file" | 规则在 `.claude/rules/`；表里每行指向新文件 |
| `AGENTS.md › Project Structure` | 说 "rules/ holds the doc style" | 说 `rules/` 放 session 的规则 |
| `AGENTS.md › Adding a rule` 前三条 | 说规则 "go in this file" | 说放进 `.claude/rules/` 里管这件事的文件 |
| `AGENTS.md › Version Control › Before every push` 第 3 步 | 只提 AGENTS.md 和 README | 加上规则文件 |
| `.claude/rules/doc-style.md` 的 JOB-1、JOB-3、JOB-4、JOB-8、JOB-12 | 文档种类和位置变了 | 写新的位置；JOB-8 不再说每条都有 ID（#177） |
| `design/README.md` 的表 | 指向搬走的 README | 指向新文件 |

另外有三句要拆短。`check:docs` 把搬过去的段落当成新写的，旧的超长句子会报红：

- `design/specs/README.md` 开头的 "A section's spec says only what that section puts in it…"，31 词，上限 30。
- `test/README.md › Component` 的 "The real stylesheet"，35 词。
- `test/README.md › Component` 的 "Render the whole page when an item needs the page"，36 词。

其余只改指针：指向这几份文档的约有 176 处，包括代码注释、hook 和 workflow。

## 怎么做

两个 PR 依次做，前一个合并后再开下一个：

1. **`harness/move-agents-rules`**：`AGENTS.md` 里的规则搬进 6 个文件，写 `Refs #162`。
2. **`harness/move-readme-rules`**：各 README 的规则搬进另外 6 个文件，写 `Closes #162`。

每个 PR 里：

- **比对**：脚本把前后的段落、列表项、表格行和代码块各排一份，指针换成同一种写法再比。剩下的差异必须正好是 › 会改的句子。结果贴进 PR 描述。
- **审查**：`doc-reviewer` 只判改了的句子和指针，没变的由比对脚本证明。
- **预算**：`AGENTS.md` 的上限从 2,500 降到 600，免得以后又长回来。`specs.md` 有 2,670 词，超过规则文件的上限 1,258，所以沿用现在的冻结值。
- **要你说一句同意**：总词数几乎不变，但 `check:doc-growth` 把 `specs.md` 当成新文件，会要 `Doc growth` 那行。

## 代价和风险

| 风险 | 怎么办 |
| --- | --- |
| 带 `paths:` 的规则要读到或改到文件才加载，之前做的计划看不到 | 影响流程的规则都不带 `paths:`；索引表留着 |
| 用 `sed -i` 这类命令改文件，不会触发加载 | 索引表仍然写着「改之前先读」 |
| 对话压缩（compact）以后，带 `paths:` 的规则要等下次碰到文件才回来 | 不带 `paths:` 的会自动重新加载 |
| 子 agent 不一定加载到 | reviewer 和 context 文件照旧写明要读哪几份 |
| 正在开的 PR 会断指针，例如 #184、#158 | 它们合并 main 后，用同一份对照表换一次指针 |
| 开头省得没有想象中多 | 每个 session 开头约 2,100 词，现在是 3,021；写代码时再加约 800 |

## 查到的事实

| 问题 | 结果 | 出处 |
| --- | --- | --- |
| 不带 `paths:` 的规则什么时候加载 | session 开始时，compact 以后也会重新加载 | code.claude.com/docs 的 `memory`、`context-window` |
| 带 `paths:` 的呢 | 碰到匹配的文件时；`sed -i` 不算 | `memory` |
| 按需加载的文件有多大上限 | 200K 上下文是 40,000 字符；最大的 `specs.md` 约 15,600 | `memory` |
| 项目 thread 里中途接上的仓库也会加载吗 | 会。放了两个临时规则文件，带和不带 `paths:` 的都加载了，试完已删 | 这个 thread 实测，Claude Code 2.1.357 |

## 不在这次做

- 规则编 ID：#177。
- 建 `mars-harness`，把共享文件里剩下的站点事实挪走：#166。例如 `specs.md` 的例子指向这个站点的 spec，`mockups.md` 写着这个仓库的链接，`workflow.md` 写着这个站点的 UI 去哪看。
