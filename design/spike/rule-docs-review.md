# Rule docs review: AGENTS.md, agents, skills

Status: awaiting owner review

> 语言：叙述用中文；文件名、命令、标题和原文引用保持英文，和仓库一一对应。

## 起因

- **范围**：每个 session、每个子 agent 都会加载的三类文书。
  - `AGENTS.md`，包括 Workflow › Where the rules live 那张表。
  - `.claude/agents/`。
  - `.claude/skills/`、`.claude/context/`、`.claude/settings.json`、`.claude/hooks/`。
- **为什么主动 review**：PR #138 的 spike `doc-style-ratchet.md` 定了"不分批迁移，靠棘轮（ratchet）"。但这三类一句错就影响每个任务，owner 决定不等 ratchet。
- **这是内容审查**：查规则对不对、放的位置对不对。不改写文风；难读的只记录。
- **核对方法**：
  - 事实对照 `package.json`、`eslint.config.mjs`（`eslint --print-config`）、`.github/workflows/`、`.github/actions/setup/`、`vercel.json`、两个 hook 的代码。
  - 在全新容器里实跑 `npm install`，看 agent 的 setup 走不走得通。
  - 用 `gh api` 查仓库设置（合并后删分支：开着）。
- **基准**：`main`@`44fa4c7`。之后合入了 `main`@`a37bda8`（#149、#160、#122），它们改了什么见 › main 合入后的变化。
- **并入 #138 的审查**：#138 的 spike session 在分工调整前做过一轮同范围的审查（`8ab8c92:design/spike/doc-style-ratchet.md` › 五，后来从那份 spike 删掉了），共 17 条。
  - 每条都重新核实过。来自那里的标 **【#138-n】**，n 是它原来的编号。
  - 和本报告重合的，并在同一条里。说法不同的，两边都写出来。
  - 只部分成立的，写明哪部分不成立。没有一条需要标"待核实"。
  - 它估的量：AGENTS.md 约 −350 词，`.claude/` 约 −300 词。按本报告的核实，其中几条删之前要先把内容搬到家里（› 重复或矛盾 › 9、10），实际删得会少一些。

## 摘要

**总体判断**：骨架是对的。one home、规则索引表、skill 交给 agent 复核，这几层分工都站得住；命令、脚本、CI job 大多真实存在。问题集中在三处：几处文件之间直接矛盾，Workbench 拷来的残留，同一份清单写了三遍、已经走样。需要两三个小 PR 修正，不需要重写。

**最严重的五条**：

1. **handoff 的分支名和 AGENTS.md 正面冲突**（› 错的 › 1）。同一个子 session 会同时读到"用系统提示给的分支"和"绝不用系统提示给的分支"。
2. **`ui-verifier` 的触发条件是 Workbench 的**（› 错的 › 2、3）。它说要在 "scenario tabs and play steps" 变化时跑，站点没有这东西。它的 setup 在新容器里跑 `npm install` 必挂（实测 `EBADDEVENGINES`）。
3. **reviewer 的 brief 清单写了三遍，已经走样**（› 重复或矛盾 › 1）。根因是 `AGENTS.md › Subagents` 把 description 定成 brief 的家，这又和 #138 定的 description 600 字符上限冲突。
4. **"推送前该跑什么"，两处都自相矛盾**。
   - 检查（› 重复或矛盾 › 2）：`Tooling` 说"除了 Playwright 全跑"，`Before every push` 说"页面变了就跑 e2e，CSS 变量变了才跑 `check:themes`"。
   - reviewer（› 重复或矛盾 › 8）：`Subagents` 末句和 spec 提醒 hook 都说"改了 spec 条目，两个 reviewer 都跑"。`write-spec` 只跑一个，而且它的 PR 没有代码可审。
5. **有规则，没人落地**（› 放错位置或空档 › 1–3）。
   - 五份 section README 不在索引表里，也没有规则说什么时候更新。
   - "touched item" 只有 `change-spec` 会处理；`write-spec`、`implement-spec` 都不提。
   - `*(bug)*` 条目没有任何 skill 负责修。

## main 合入后的变化

#149（规则进 `.claude/rules/doc-style.md`，加 `doc-reviewer`）和 #160（AGENTS.md 加 `Talking with the owner`，doc growth 改成在 PR 描述里写批准）合入后，下面几条发现变了。没列出的都还成立。

- **brief 的家**（› 重复或矛盾 › 1）：根因已修。`doc-style.md` › JOB-6 写明 agent 的 brief 在 › The brief，JOB-10 写明 description 只说做什么、什么时候用；`Subagents` 里 "Each agent's description says what its brief needs" 已删。
  - 还剩：三份 description 仍超 600 字符（`change-spec` 1,033、`implement-spec-reviewer` 1,015、`write-spec-reviewer` 817），四处 skill 仍各写一遍 brief。`check:docs` 只查改到的块，所以它们没有报红。
- **`.claude/` 的索引行**（› 放错位置 › 5）：基本已解决。`doc-style.md` › Each kind of doc 给 skill、agent、context、`.claude/rules/` 文件各定了职责，AGENTS.md 的表也指向它。
- **索引表**：spec、spike 两行从表里移到了 `doc-style.md` › JOB-3、JOB-4。表现在是 8 行，加 `doc-style.md` 一行。
- **只读 hook**（› 放错位置 › 6，第 9 题）：hook 已改成按 agent 列名单（`ALLOWED_COMMANDS_BY_AGENT`），`doc-reviewer` 已在里面。`write-spec-reviewer` 仍不在，第 9 题仍要答，选 a 的话只加一行。
- **自动加载**（› 新方向 › 待核实）：#149 已答。Claude Code 只在 session 改一份文档、或读子文件夹里的文档时自动加载 `doc-style.md`，子 agent 靠不住，所以 `doc-reviewer` 自己读它。本报告对 reviewer 的建议本来就是这样，不变。
- **向 owner 提问的方式**：#160 的 `Workflow › Talking with the owner` 规定一个决定只问一次、owner 答之前不推它的任何选项。下面的待定问题照此处理，修复 PR 1 等第 1、3、4 题的答案再开。

## spike 给的三条线索：核实结果

- **"complex task" 两处定义不一致**：属实。【#138-3】
  - `AGENTS.md › Spike first`："several PRs, a new kind of page or content, a new dependency, or a choice with real tradeoffs"。
  - `design/spike/README.md`："several PRs, a data-model change, a new tool surface, or a choice with real tradeoffs — or a design or tooling question with no owner decision yet"。
  - 后者的 "data-model change, a new tool surface" 是 Workbench 的说法，站点没有数据层。
- **brief 清单三处各写一遍**：属实【#138-11】，而且已经走样（› 重复或矛盾 › 1）。
- **悬空指针**：属实。【#138-17】`design/specs/README.md › Writing items from a design` 指向 `AGENTS.md › Layers`，这一节不存在。
  - 不在本次范围的文件里，但 `write-spec-context.md` 要求把 specs README "in full" 读完。所以每个写 spec 的 session 和 reviewer 都会读到它。
  - #138 的必修清单 a 已经包含它，这里不重复计。
- **索引表的 8 行**：全部指向真实存在、并且真写着那条规则的家（和 #138 的结论一致）。
- **其余指针**：本次范围内的 `File › Heading` 指针全部能解析，包括指向加粗 bullet 名的（`Version Control › Remote sessions`、`Every test › See it fail`）。

## 发现：错的

会让 agent 做错事，或说了不真实的事。

### 1. handoff 分支名和 Version Control 冲突

- **位置**：`.claude/skills/design-handoff/SKILL.md › Rules for every session › Branches`；`AGENTS.md › Version Control › Branch names`。
- **问题**：
  - skill："each set as the child's outcome branch when it is started, so it is the branch the child's system prompt names (AGENTS.md › Version Control)"。
  - AGENTS.md："A cloud session never uses the branch name its system prompt fixes: it names its branch for what the PR does"。
  - skill 还把自己的做法归给 AGENTS.md，指针指向的正是反对它的那条。子 session 两条都会读到。
- **建议**：在 `Branch names` 加一个例外，"a child session started with an outcome branch keeps it"。skill 保留做法，指针改成指向这个例外。
- **增删**：AGENTS.md +15 词；skill 改 0。

### 2. `ui-verifier` 的触发条件和 brief 是 Workbench 的

【#138-12】

- **位置**：`.claude/agents/ui-verifier.md › description`。
- **问题**：
  - "Use it when AGENTS.md › UI Workflow calls for a browser check (layout changes, new or changed scenario tabs and play steps, or the owner asks)"。
  - "Give it what changed, the scenario pages and tabs to open"。
  - scenario tab、play step 是 Workbench Design Console 的概念。同一文件第 8 行自己说 "the site has no Design Console"。
  - 正文 › The brief 的例子也是 Workbench 的："the badge row wraps and the size chip stays right-aligned"。
  - `AGENTS.md › UI Workflow` 的触发条件是 "A layout change (wrapping, overflow, breakpoints), a new figure, or the owner's request"。两边不一致，"新 figure" 在 description 里没有。
- **建议**：括号整段删掉，只留"when AGENTS.md › UI Workflow calls for a browser check"；"scenario pages and tabs" 改成 "the pages, widths and themes"，和正文 › The brief 一致。例子换成站点的，比如"at 390 px the Work section's case titles wrap to two lines at most"。
- **增删**：约 −15 词。

### 3. `ui-verifier` 的 setup 在新容器里必挂

- **位置**：`.claude/agents/ui-verifier.md › Setup` 第 1 步。
- **问题**：
  - 原文："If there is no `node_modules`, run `npm install`"。
  - 本次在新容器实跑：`npm error EBADDEVENGINES required: { name: 'npm', version: '11.19.1' }`。
  - 正确做法在 `AGENTS.md › Session start`：先 `npm install -g npm@<that version>`。agent 不读 AGENTS.md 的这一节。
- **建议**：第 1 步改成指向 `AGENTS.md › Session start`，不重述。
- **增删**：约 +10 词。

### 4. `write-spec` 的指针指向一条不存在的规则

【#138-16】部分重合：它指出这一条重述了 `AGENTS.md › Issues`。属实，下面一并处理。

- **位置**：`.claude/skills/write-spec/SKILL.md › 4. Report and hand off` 第 2 条。
- **问题**：
  - 原文："The spec lands with no code, on the design PR or a spec PR of its own (AGENTS.md › UI Workflow)"。
  - `UI Workflow` 没有说 spec 可以放在 design PR 里。
  - `AGENTS.md › Issues` 说的是 "three issues in order, each closed by its own PR"。
  - `design-handoff` 也是先合 design PR，再开 spec PR。
- **另外**：同一条的后半句也是重述。
  - 原文："The spec PR closes the `feature-spec` issue; the questions still open go on the `feature-implement` issue"。
  - 家在 `AGENTS.md › Issues`："each closed by its own PR"，以及 "The open questions a step leaves travel on the next step's issue"。
  - 家里两样都有，可以只留指针。
- **建议**：删掉 "on the design PR or"，或者由 owner 决定是否允许，写进 `UI Workflow`（› 待 owner 决定 › 6）。
- **增删**：约 −6 词。

### 5. `change-spec` 的"四组"对不上

- **位置**：`.claude/skills/change-spec/SKILL.md › 5. Review and report`。
- **问题**：
  - 原文："Its description lists the items by the four groups of step 2"。
  - step 2 的四组是：Added / Edited and deleted / Touched / Not an item。
  - 同一节给 reviewer 的四组是：added, edited, deleted, touched。
  - "Not an item" 不是条目，不该出现在条目清单里。
- **建议**：改成 "by the groups the reviewer's brief names: added, edited, deleted, touched"。
- **增删**：约 +5 词。

### 6. `implement-spec-reviewer` 的"已跑检查"清单走样

- **位置**：`.claude/agents/implement-spec-reviewer.md › The brief`。
- **问题**：
  - 原文："the checks the main session ran (lint, typecheck, the test suites, e2e when a page changed)"。
  - `Before every push` 的清单还有 `format`、`knip`、`check:spec`。
  - 这是同一份清单的第三个版本（› 重复或矛盾 › 2）。
- **建议**：括号改成 "(AGENTS.md › Version Control › Before every push)"。
- **增删**：约 −5 词。

### 7. "the site's own rules" 说多了

- **位置**：`AGENTS.md › Tooling`。
- **问题**：
  - 原文："ESLint owns correctness; the site's own rules live in `scripts/eslint/`:"，后面列了八条。
  - 实际只有两条在 `scripts/eslint/`（`destructure-data`、`firm-pen`）。其余六条是 `eslint.config.mjs` 里配置的现成规则（`no-explicit-any`、`no-console`、`id-length` 等，已用 `eslint --print-config` 核对，都开着）。
- **建议**：改成 "ESLint owns correctness (`eslint.config.mjs`; the site's own rules in `scripts/eslint/`):"。
- **增删**：约 +3 词。

### 8. hook 的 workaround 没按规则标

- **位置**：`.claude/hooks/reviewerCommands.mjs` 文件头注释。
- **问题**：
  - 原文："The hook lives in the project's settings, not in the reviewer's own frontmatter: in a cloud session, Claude Code 2.1.333 never ran a hook declared there"。
  - 这是绕开 Claude Code 的问题。`AGENTS.md › Coding Conventions › General` 要求这类注释以 `Workaround (<whose>):` 开头。
- **建议**：这句改成以 `Workaround (Claude Code):` 开头。
- **增删**：+2 词。

## 发现：重复或矛盾

### 1. reviewer 的 brief 清单写了三遍

【#138-11】它的建议和这里一致：家在 agent › The brief，skill 只补特有项。

- **位置**：
  - `AGENTS.md › Subagents`："Each agent's description says what its brief needs"。
  - 两个 reviewer 的 `description` 和正文 › The brief。
  - `write-spec › 3. Review`、`change-spec › 3`、`implement-spec › 4. Review`、`change-spec › 5`。
- **问题**：版本之间已经不一样。
  - `write-spec-reviewer`：正文有 "the questions it left open for the owner"，description 没有。
  - `change-spec` 给 `write-spec-reviewer` 的 brief 没有 "the owner's answers that aren't in the review log yet"，另外两处有。
  - `implement-spec` 给 reviewer 的 ID 只有 "built and removed"；description 是 "built, removed, edited, touched or audited"。
- **根因**：`Subagents` 把 description 定成 brief 的家。description 于是变长：`change-spec` 约 1,060 字符，`implement-spec-reviewer` 约 1,010，`write-spec-reviewer` 约 820。#138 已定 description 上限 600。
- **建议**：
  - brief 的家改成 agent 正文 › The brief。
  - description 只写做什么、什么时候用，外加一句 "Its brief: › The brief"。
  - skill 只写这次要填的值，前面一句 "with its brief (`<agent>.md` › The brief)"。
- **增删**：三份 description 合计约 −250 词；四处 skill 合计约 −80 词；`Subagents` 一句改写，±0。

### 2. 推送前跑哪些检查，三个版本

【#138-8】它把 `› Commands` 当家。`Commands` 只列命令和它跑什么，不说推送前跑哪些，所以这里仍推荐 `Before every push` 当家。

- **位置**：`AGENTS.md › Tooling` 最后一条；`AGENTS.md › Version Control › Before every push` 第 4 步；`implement-spec-reviewer.md › The brief`。
- **问题**：
  - Tooling："CI runs `format:check`, `lint`, … `check:themes`, `check:spec`, the Vitest suite and the Playwright suite … — run all but Playwright before pushing"。
  - Before every push："run `npm run format`, then `lint`, `typecheck`, `knip`, `check:spec`, `npm test` (and `check:themes` when CSS variables changed); run `npm run test:e2e` when a page changed"。
  - 两处在 `check:themes` 和 e2e 上说法相反。
  - Tooling 的 CI 清单还漏了 `check:review-log`、`check:mockup-links`，而 › Commands 把它们标成 "(CI)"。它们确实在 CI 里，只是在单独的 workflow。
- **建议**：`Before every push` 是家。Tooling 只说 "CI runs every check › Commands marks (CI); what to run before a push: › Before every push"。
- **增删**：约 −30 词。

### 3. "complex task" 两处定义

- 见 › spike 给的三条线索。
- **建议**：定义只留一处，另一处指过去。放哪里见 › 待 owner 决定 › 3。
- **增删**：约 −20 词。

### 4. handoff 自己合 design PR，AGENTS.md 没记这个例外

- **位置**：`design-handoff › Main session` 第 2 步；`AGENTS.md › Version Control › Merge`。
- **问题**：
  - skill："The owner asking for the handoff is the ask to merge it"。
  - AGENTS.md 只在 owner 说 "合并" 时合并。
  - 两条都说得通，但例外只写在 skill 里。没加载这个 skill 的 session 读不到。
- **建议**：`Merge` 加半句 "or asks for a design handoff (the `design-handoff` skill)"。
- **增删**：约 +10 词。

### 5. 同一条 mockup 规则写在三处

【#138-5】

- **"建完就删 mockup"**：
  - `AGENTS.md › UI Workflow › Build it exactly`："Once the design is fully built, delete its mockup"。
  - `design/README.md › Mockups`："Once a design is fully built, its mockup is deleted"。
  - `implement-spec › 3. Build`："Once every item the mockup shows is built, delete the mockup (AGENTS.md › UI Workflow)"。
- **"PR 描述里放 raw.githack 链接"**：`AGENTS.md › UI Workflow` 的 Design 条和 `design/README.md › Mockups` 各写一遍；`ui-design › 4. Options` 又写一遍"give the owner the mockup's link in your reply"，带指针。
  - 注意："在回复里也给链接、不把文件发进对话"只在 AGENTS.md 有，design README 没有。搬家时要一起搬过去，不能只删。
- **建议**：两条都只留在 `design/README.md › Mockups`（索引表就是这么指的），AGENTS.md 和 skill 指过去（› 放错位置 › 4）。
- **增删**：AGENTS.md 约 −45 词。

### 6. 两个 review 循环规则不同

- **位置**：`write-spec › 3. Review` 第 2 条；`implement-spec › 4. Review` 第 5 条。
- **问题**：
  - write-spec："run the reviewer again after every change to the spec, however small … until it passes"。没有上限。
  - implement-spec："A change gets three rounds at most"。
  - 也许是有意的，但没写理由。
- **建议**：› 待 owner 决定 › 5。

### 7. "图是 React SVG" 写了三遍

- **位置**：`AGENTS.md › Page structure › Figures are React SVG components`；`src/components/site/drawings/README.md` 开头；`design/design-language/README.md › Motifs`。
- **问题**：
  - AGENTS.md 那条里，"Content names a drawing by its key, and `site/drawings/` draws it" 是只有 drawing 才需要的规则。drawings README 第一段几乎原样写了一遍。
  - 索引表已经把 drawing 指向 drawings README。
- **建议**：AGENTS.md 只留"图是主题跟随的 React SVG，照片在 `public/`"，key 的机制留给 drawings README。
- **增删**：约 −15 词。

### 8. "两个 reviewer 都跑"和 write-spec 的流程矛盾

【#138-7】它判为重复、建议删。核实后是矛盾，不只是重复。

- **位置**：`AGENTS.md › Subagents` 末句；`.claude/hooks/specChangeReminder.mjs` 的提醒文字；`write-spec › 3. Review`。
- **问题**：
  - AGENTS.md："A change that touches a spec's items runs both reviewers before the push"。
  - hook 在每个第一次碰 spec 的 session 里说："both `write-spec-reviewer` and `implement-spec-reviewer` run on it, whatever the change"。
  - 上面两条 bullet 说得更细：`implement-spec-reviewer` 管"builds, edits or deletes spec items or the tests"。
  - `write-spec` 只跑 `write-spec-reviewer`。它的 PR 只加 *(pending)* 条目，没有代码和测试给 `implement-spec-reviewer` 审。
- **建议**：末句改成"spec 和代码在同一个 PR 里改时，两个都跑"，hook 文字跟着改。› 待 owner 决定 › 12。
- **增删**：约 ±0 词。

### 9. `design/` 子目录在两处列

【#138-4】部分成立。

- **位置**：`AGENTS.md › Project Structure` 的树；`design/README.md › What lives where` 的表。
- **问题**：两处都列 `design-language/`、`specs/`、`spike/`、`mockup/`、`brainstorm/`。
- **不能直接删**：AGENTS.md 的树写了 `specs/` 下的 `drawings/` 和 `common/`；design README 的表只提 `drawings/`，没有 `common/`。
- **建议**：先把 `common/` 写进 design README 的表，再把 AGENTS.md 的树停在 `design/` 一行。
- **增删**：AGENTS.md 约 −50 词，design README 约 +10 词。

### 10. "新 UI 走 design→spec→implement"讲两遍

【#138-6】部分成立。

- **位置**：`AGENTS.md › Workflow › Issues`；`AGENTS.md › UI Workflow`；`design/README.md › Mockups`。
- **问题**：三处都讲这个顺序。
- **不能直接删**：`Issues` 那句还带两样别处没有的东西："each closed by its own PR"，和 "The open questions a step leaves travel on the next step's issue"。
- **建议**：`Issues` 只讲 label 和这两样，顺序指向 `UI Workflow`；design README 那句删掉。
- **增删**：约 −30 词。

### 11. 字体写了两遍

【#138-10】属实。

- **位置**：`AGENTS.md › Page structure › Figures`；`design/design-language/README.md › Type › Where the faces live`。
- **问题**：
  - AGENTS.md："the fonts (`public/fonts/`, each with its licence)"。
  - design-language 写得更全："every face is a file in `public/fonts/`, beside its licence … loaded with `next/font/local`"。
- **建议**：AGENTS.md 删掉字体这半句。家里信息齐全，不丢东西。
- **增删**：约 −10 词。

### 12. handoff 重述 Remote sessions

【#138-15】属实。

- **位置**：`design-handoff › Rules for every session › Each child session owns its PR`。
- **问题**：
  - 原文："it subscribes to the PR's activity, gets CI green, and handles the owner's reviews and logs them by `reviews/AGENTS.md`"。
  - `AGENTS.md › Version Control › Remote sessions` 已说 "subscribes to its activity and sees it through"；记 review 是 `reviews/AGENTS.md` 第 1 条。
- **建议**：只留指针。家里两样都有，不丢东西。
- **增删**：约 −20 词。

## 发现：放错位置或空档

### 1. 五份 section README 不在索引里

【#138-2】

- **位置**：`AGENTS.md › Where the rules live`；`src/components/site/*-section/README.md`（5 份，约 2,300 词）。
- **问题**：
  - 它们是"文件夹地图"（"A map of this folder"）。没有任何规则说一个 section 要有它、它写什么、什么时候改。
  - 只有 `change-spec › 4. Build` 第 4 条要求更新："The READMEs of the folders whose components changed say what is now true"。`implement-spec` 不提。
  - `Before every push` 第 3 步只管 "AGENTS.md, or a README it indexes"，它们不在索引里。
  - `AGENTS.md › Project Structure` 也没提。
- **建议**：
  - 表里加一行：`a section's folder (src/components/site/<section>/)` → 它自己的 README。
  - 规则家放在 `AGENTS.md › Page structure › Component placement` 下面一句："each section's folder has a README that maps it; a change to its components updates it"。
  - `change-spec` 那条改成指过去；`implement-spec › 5. Report` 也指过去。
- **增删**：约 +35 词。

### 2. "touched item" 只有 `change-spec` 会处理

- **位置**：`design/specs/README.md › Items and IDs` 倒数第二条是家；`write-spec`、`implement-spec`。
- **问题**：
  - 家里写的是所有改动："A change edits, too, every built item whose words it makes wrong or narrower"。
  - `write-spec`、`implement-spec` 里搜不到 touch 或 narrower 的这层意思。走 mockup 流程的改动，不会有人去找被它改错的老条目。
- **建议**：`write-spec › 2. Write` 加一步：按 `change-spec › 2. Sort the change › Touched` 的办法搜。由 write-spec 标 *(removing)* 加新条目 *(pending)*，还是直接改，见 › 待 owner 决定 › 7。
- **增删**：约 +30 词。

### 3. `*(bug)*` 条目没人修

- **位置**：`design/specs/README.md › Items and IDs` 定义了 *(bug)*（"built but wrong, held by an `it.fails`"）；所有 skill。
- **问题**：
  - 没有一个 skill 的 description 覆盖"修一个 bug 条目"：去掉标记、`it.fails` 改回 `it`。
  - `implement-spec` 只管 pending、removing；`change-spec` 的触发是"加、改、删条目"，修 bug 不改条目的字。
  - Claude 选 skill 时会落空，或者两个都沾一点。
- **建议**：`change-spec` 的 description 和 › 2 加一组 "Fixed: a *(bug)* item made right"。› 待 owner 决定 › 8。
- **增删**：约 +25 词。

### 4. 只有一类文件需要的规则写在 AGENTS.md

- **mockup 链接发在回复里**：`AGENTS.md › UI Workflow` 的 Design 条（488 字符），"After every push that changes a mockup, a cloud session links it … gives the same raw.githack link in its reply"。只有 mockup 需要，应搬到 `design/README.md › Mockups`。约 AGENTS.md −45 词，design README +20 词。
- **只处理已提交的 review**：`AGENTS.md › Version Control › Act on submitted reviews only`。索引表说 "addressing the owner's review on a PR" 去读 `reviews/AGENTS.md`，那里没有这条。应搬过去。±0。
- **拷贝来源的规则藏在引用块里**：`AGENTS.md` 开头的 `>` 块，"Every file copied from `mars-workbench` says so at its top … When the product's harness improves, port what applies here"。这是一条规则，不是注释。应放进 `Workflow › Adding a rule` 或单独一个标题。±0。
- **README Current State 的规则**【#138-9】：`Before every push` 第 2 步（494 字符），细到状态文字怎么写（"`v0 done - pending details` to `v0 done`"）。只有 `README.md` 需要。
  - 可以留一句在推送清单，细节搬走。
  - 搬到哪：#138 建议 `design/README.md › App README`（那里已经说 Current State 在根 README）。根 `README.md` 是给人看的，放规则不合适，所以同意 #138。约 AGENTS.md −70 词，design README +70 词。

### 5. `.claude/` 自己没有索引行

【#138-1】

- **位置**：`AGENTS.md › Where the rules live`。
- **问题**：
  - 改 skill、agent、context、hook 前该读什么，表里没有。
  - 规则散在 `Adding a rule`（不重述）、`Subagents`（brief 在 description）、`Project Structure`（hook 的用途）。
  - #138 要加 `doc-reviewer` 和 description 上限，会再多一处。
- **建议**：表里加一行 `.claude/` → `AGENTS.md › Adding a rule` 和 `› Subagents`。规则还不多，不必新开 README。
- **增删**：约 +12 词。

### 6. 只有一个 reviewer 被 hook 管着

- **位置**：`.claude/hooks/reviewerCommands.mjs`；`.claude/agents/write-spec-reviewer.md`、`ui-verifier.md`。
- **问题**：
  - hook 只管 `implement-spec-reviewer`（`REVIEWER_AGENT = 'implement-spec-reviewer'`）。
  - `write-spec-reviewer` 也有 Bash，description 说 "It never edits the repository"，但没有机制保证。
  - `ui-verifier` 要跑 `npm install` 和 dev server，本来就管不住，这个可以接受。
  - `AGENTS.md › Project Structure` 写的是 "hold a subagent to its job"，单数，和事实一致，不算错。
- **建议**：› 待 owner 决定 › 9。#138 的 `doc-reviewer` 也会用这个 hook，可以顺手把名单做成数组。

### 7. 提醒 hook 在第一次"读"时就用掉了

- **位置**：`.claude/hooks/specChangeReminder.mjs`。
- **问题**：
  - 任何提到 `design/specs/` 的 shell 命令都会触发，包括 `grep`、`cat`（本次 review 就触发了一次）。
  - 每个 session 只提醒一次。所以第一次读 spec 时提醒就用完了，真正动手改的时候不会再出现。
  - 文件头说它在 "the moment it starts on a spec" 出现。实际上它出现在第一次读的时候。
- **建议**：低优先级。Bash 只在写操作时触发，或者等第一次 Edit/Write 时再记"已提醒"。也可以不改：提醒文字本身说了 "Only reading a spec needs neither"。
- **增删**：代码约 5 行。

### 8. `implement-spec-reviewer` 的 audit 模式没人调用

- **位置**：`.claude/agents/implement-spec-reviewer.md › description`、› The brief、› Read。
- **问题**：
  - description："or to audit the tests already holding a spec's items"。正文为它写了两处特例。
  - 没有 skill、也没有 AGENTS.md 的规则会触发 audit。
  - 这让 agent 有两个工作，brief 也更长（brief 段 943 字符，是三类文书里最长的一块）。
- **建议**：删掉 audit 模式，或者给它一个调用方。› 待 owner 决定 › 10。
- **增删**：删的话约 −40 词。

## 发现：不适用

从 `mars-workbench` 拷来、站点用不上的。

- **`ui-verifier` 的 scenario tabs**：见 › 错的 › 2。
- **`ui-design › 2. What exists`**【#138-13】：
  - 原文："grow After out of the same parts — the same card faces, kind colours and signals"。
  - 仓库代码里搜不到 "card face"、"kind colour"。站点的卡片是 section card，没有 kind。
  - drawings 里有 "signal"（"as a signal runs under a gate"），但那是画里的东西，不是可复用的部件。
  - 建议换成站点的部件：section、display box、drawing。约 ±0 词。
- **`ui-design › 2`** 用 `design/specs/<feature>.md`，别处都是 `<page>`。小事，顺手改。
- **范围外、但被 context "in full" 拉进来的**：
  - `design/specs/README.md`：Board、server、"R4 on the board, R1 on the server"、`AGENTS.md › Layers`、Board R6。
  - `design/spike/README.md`："a data-model change, a new tool surface"，以及 habit / project / `create_plan` 的例子。
  - 这些已在 #138 的必修清单 c 里，这里不重复计。只补一点：spike README 也该算进去。
- **8 个 `.claude/` 文件头的 "no Design Console"**【#138-14】：
  - 三个 skill、三个 agent、两个 context 的开头都写 "the site has no Design Console and no data layer"。
  - 这不算错：它说明和 Workbench 比少了什么。
  - 但站点从来没有 Design Console，对读者是噪音；`ui-verifier` 的 scenario tabs 正好说明这句没起作用。
  - 建议只留 "Adapted from `mars-workbench`@`<commit>`"，差别只在真有差别时写。约 −70 词。

## 发现：难读

只记录，不改写。按块长度和 #22 的标准，最难读的几处：

| 位置 | 长度 | 难在哪 |
| --- | --- | --- |
| `implement-spec-reviewer.md › The brief` 第一段 | 943 字符 | 一段里有 brief 的六样东西、三类 ID、change-spec 特例、touched 的定义 |
| `change-spec › description` | 约 1,060 字符 | 两个破折号插入语，三种触发，三个"Not for" |
| `AGENTS.md › Adding a rule` | 719 字符 | 一段五条规则，外加一个讲 sub-ID 的括号 |
| `implement-spec › 2. Plan` 第一段 | 667 字符 | 拆分门槛、怎么提问、handoff 例外、harness 例外，挤在一段 |
| `design-handoff › Rules › No questions` | 584 字符 | 规则、例外、两种仍要上报的情况，在一条 bullet 里 |
| `ui-design › 5. Review rounds` | 532 字符 | 一段里有五个步骤和一条"pick 不是批准" |
| `AGENTS.md` 开头的引用块 | 499 字符 | 来源说明里夹着两条规则（› 放错位置 › 4） |

- 改到这些块的 PR，会被 #138 的 ratchet 逼着重写。上面建议的修复会碰到前三块。

## 新方向：规则进 `.claude/rules/`，reviewer 按编号判

owner 定的方向（经父 session 转述）。这里只把它和本报告的发现对齐，现在不实现。

### 方向本身

- **规则集放进 `.claude/rules/`**：
  - 每份规则一个文件。
  - frontmatter 用 `paths:` 声明它管哪些路径。读或改匹配的文件时，Claude Code 自动加载它。
  - 第一份是 `doc-style`，#149 已合入；`AGENTS.md › Documentation Style` 已缩成指针。
- **reviewer 不自带规则**：它只对照所审规则的条目编号，逐条判 PASS / FAIL / UNSURE，和 `write-spec-reviewer` 判 spec 条目一样。#149 已把这条写成 `doc-style.md` › JOB-11。
- **老规则不分批迁移**：test、specs、spike、design-language 的规则，在被改到时、或在本报告的修复 PR 里，搬进 `.claude/rules/` 并加编号。
  - 过渡期，Where the rules live 表同时指向 README 和 `.claude/rules/`。
- **索引表**：可以让 CI 读每份规则的 `paths:`，核对或生成 Where the rules live 表。

### 自动加载

- #149 实测：Claude Code 只在 session 改一份文档、或读子文件夹里的文档时自动加载规则，子 agent 不一定加载。
- 所以 reviewer 不能靠自动加载。context 文件和 agent 的 › Read 要把它该读的规则文件一份份列出来，`doc-reviewer` 已经这样做（› 受影响的发现 › 各 reviewer 的规则来源）。

### 受影响的发现

- **brief 的家**（› 重复或矛盾 › 1；第 2 题已定 a）：
  - 修法不变。brief 仍以 agent 正文 › The brief 为家。
  - 变的是 brief 旁边的"标准"：context 文件的 › The standard 改成列 `.claude/rules/` 里的规则文件。reviewer 报告里的 "the rule by file and heading" 改成 "the rule's ID"。
- **各 reviewer 的规则来源**：
  - `write-spec-reviewer`：标准是 `design/specs/README.md`，约 2,700 词，没有编号。要搬成 `.claude/rules/specs.md`，每条加编号。#138 必修 c 要删的 Workbench 内容应该先删、再搬，免得把不适用的规则也编上号。
  - `implement-spec-reviewer`：标准散在五处。`test/README.md`、`AGENTS.md › Page structure`、`› Coding Conventions`、`› UI Workflow`、`design/design-language/README.md`。都没有编号。这是最大的一块，要分开搬。
  - `ui-verifier`：不需要改造。它判的是 brief 里的每条检查句，这些句子本身就是它的"条目"，不依据仓库规则。只做 › 错的 › 2、3 的修复。
  - `implement-spec-reviewer` 的 › Check 里有四条它"自己查"的规则（代码做到条目说的、断言能失败、break 是真的、删了就是没了）。改造后这四条也要有编号，放进 tests 规则里，不再写在 agent 里。
- **索引表的空档**（› 放错位置 › 1、5）：
  - 修法变了。section README 和 `.claude/` 不再手加表行，而是各写一份带 `paths:` 的规则文件。比如 section README 的规则写进 `.claude/rules/section-readme.md`，`paths:` 是 `src/components/site/*-section/**`。
  - 表由 CI 对着 `paths:` 核对，空档会被查出来，不用靠人发现。
- **只有一类文件需要的规则**（› 放错位置 › 4）：
  - 修法变了。mockup 链接规则原计划搬到 `design/README.md › Mockups`，现在应该直接进 `.claude/rules/mockups.md`，免得搬两次。
  - "只处理已提交的 review" 同理：进 reviews 的规则文件，`paths:` 是 `reviews/**`。
- **"complex task"**（› 重复或矛盾 › 3，第 3 题）：选 b（放 spike README）的话，它会跟着 spike 规则一起进 `.claude/rules/spike.md`。选 a 不受影响。
- **不受影响**：› 错的 › 1–8；› 重复或矛盾 › 2、4、6、8；› 放错位置 › 2、3、6、7、8。这些是事实错误或流程空档，放在哪个文件里都得改。

## 建议的修复 PR

按新方向调整后分五个，按顺序。#149 已合入，不再有 `AGENTS.md` 的冲突；每个 PR 等它依赖的待定问题答完再开。

1. **改错和矛盾**（`harness`，小）。
   - 内容：› 错的 › 1–8；› 重复或矛盾 › 2、3、4；› 不适用里 `ui-design` 的两处。
   - 约 −60 词。
2. **brief 和重复各归一个家**（`harness`）。
   - 内容：› 重复或矛盾 › 1、5、7、9–12；› 放错位置 › 4；› 不适用里的 8 个文件头。
   - 只在一类文件需要的规则，直接搬进 `.claude/rules/`，带 `paths:` 和编号（第 16 题）。
   - 三份 description 压到 600 字符以下。
   - 约 −580 词（搬进家里的约 +100 词已扣掉）。
3. **spec 规则编号，`write-spec-reviewer` 按编号判**（`harness`）。
   - `design/specs/README.md` 的规则搬进 `.claude/rules/specs.md`，每条加编号；README 只留目录说明。
   - 前提：#138 必修 c 先删掉 Workbench 内容。
   - `write-spec-reviewer` 的报告改成按规则编号；`write-spec-context.md` 指向新文件。
   - 会改 spec 写法规则，但不改任何 spec 条目，所以不需要两个 spec reviewer。
   - 词数大致持平，多出编号。
4. **测试和代码规则编号，`implement-spec-reviewer` 按编号判**（`harness`，大，可再拆）。
   - `test/README.md` 的规则进 `.claude/rules/tests.md`；agent › Check 里的四条也并进来。
   - `AGENTS.md › Page structure`、`› Coding Conventions` 是否搬，见第 14 题。
   - `implement-spec-reviewer` 的报告改成按规则编号；`implement-spec-context.md` 指向新文件。
   - 词数大致持平；AGENTS.md 若搬代码规则，约 −750 词。
5. **补空档和索引核对**（`harness`，等 owner 答完问题）。
   - 内容：› 放错位置 › 1、2、3、5、6、8，以及 7 如果要改；› 重复或矛盾 › 8。
   - section README、`.claude/` 的规则以带 `paths:` 的规则文件补上。
   - 加 CI 检查：Where the rules live 表和各规则文件的 `paths:` 一致（第 15 题）。
   - 约 +150 词，外加一个检查脚本。

- **和 #138 的分工**：#138 必修 a（悬空指针）、c（specs README 的 Workbench 内容）留在 #138 那边。b（complex task）在这里的 PR 1 做。
- **`ui-verifier`** 不进 PR 3、4，它的修复全在 PR 1。
- 五个都在 #22 下面做。是否开 issue 由 owner 定（AGENTS.md › Issues）。

## 待 owner 决定的问题

1. **handoff 的分支名**：
   - a. `Branch names` 加例外：带 outcome branch 启动的子 session 用它。（推荐：handoff 需要可预测的分支名，build 要叠在 spec 上。）
   - b. handoff 不再设 outcome branch，子 session 自己起名，再把分支名报给父 session。
2. **brief 的家**：
   - a. agent 正文 › The brief；description 和 skill 指过去，skill 只填值。（推荐。）
   - b. 保持 description 是家。要满足 600 字符上限，只能删掉 brief 里的内容。
   - **已定**：a。brief 的家是 agent 正文 › The brief；description 只写做什么、什么时候用；skill 只填值。
3. **"complex task" 定义放哪**：
   - a. `AGENTS.md › Spike first`，spike README 指过去。（推荐：每个任务开始时都要判断，AGENTS.md 每次都加载。）
   - b. `design/spike/README.md`，AGENTS.md 只留一句指针。（#138 的推荐：spike 的事归 spike README。）
4. **推送前检查的家**：
   - a. `Before every push` 是家，`Tooling` 只指过去。（推荐。）
   - b. `Tooling` 是家，`Before every push` 只写"跑 › Tooling 的检查"。
5. **write-spec 的 review 轮数**：
   - a. 和 implement-spec 一样，最多三轮，剩下的写进报告。（推荐：两个流程一致。）
   - b. 不设上限，保持现状。
6. **spec 能不能放在 design PR 里**：
   - a. 不能，删掉 `write-spec` 的那半句。（推荐：和 Issues 的"三个 issue、三个 PR"一致。）
   - b. 能，写进 `UI Workflow` 当例外。
7. **mockup 流程里的 touched item**：
   - a. write-spec 找出来，标 *(removing)*，再写新条目 *(pending)*。（推荐：符合 specs README 的"spec 先合"规则。）
   - b. implement-spec 在建的时候直接改。
8. **`*(bug)*` 条目归谁**：
   - a. 并进 `change-spec`，多一组 "Fixed"。（推荐：同样是没有 mockup 的、一个 PR 里改完的改动。）
   - b. 等第一个 bug 条目出现再说。
9. **`write-spec-reviewer` 要不要 hook**：
   - a. 加：只许 `git diff`、`git show`、`git log`、`npm run check:spec`，和 `implement-spec-reviewer` 一样。（推荐。）
   - b. 不加，靠 description 里的"never edits"。
10. **`implement-spec-reviewer` 的 audit 模式**：
    - a. 删掉。（推荐：没有调用方，还让 brief 更长。）
    - b. 留着，在 `implement-spec` 或 `AGENTS.md › Subagents` 写明什么时候用。
11. **section README**：
    - a. 加索引行，规则家放在 `Page structure`，implement-spec 和 change-spec 都指过去。（推荐。）
    - b. 不立规则，地图写成什么样随它。
12. **哪些改动跑两个 spec reviewer**：
    - a. spec 和代码在同一个 PR 里改时跑两个；只改 spec（write-spec）跑 `write-spec-reviewer`；只建条目（implement-spec）跑 `implement-spec-reviewer`。末句和 hook 照此改。（推荐：和三个 skill 现在的做法一致。）
    - b. 保持"都跑"。write-spec 也要跑 `implement-spec-reviewer`，但它没有代码可审。
13. **reviewer 的标准什么时候编号**：
    - a. 在 PR 3、4 里一次搬完一个 reviewer 的全部标准。（推荐：reviewer 按编号判，就要它的标准全部有编号。只搬一半时，报告里会一半是编号、一半是"文件 › 标题"。）
    - b. 被改到时才搬，和其他老规则一样。
14. **`AGENTS.md › Page structure`、`› Coding Conventions` 进不进 `.claude/rules/`**：
    - a. 进，搬成 `.claude/rules/code.md`，`paths:` 是 `src/**`，AGENTS.md 只留指针。（推荐：只有改代码时才需要；AGENTS.md 能短约 750 词；`implement-spec-reviewer` 的标准也能全部编号。）
    - b. 留在 AGENTS.md，因为每个任务都加载它。
15. **索引表和 `paths:` 怎么对上**：
    - a. CI 核对：表还是人写的，每行要和某个规则文件的 `paths:` 对上，反过来也一样。（推荐：表里有给人看的说明，生成的表写不出来。）
    - b. CI 从 `paths:` 生成整张表。
    - c. 不查，靠 `doc-reviewer`。
16. **PR 2 里要搬家的单文件规则搬去哪**：
    - a. 直接进 `.claude/rules/`。（推荐：免得先搬进 README、以后再搬一次。）
    - b. 先进对应的 README，等那个 README 整体迁移时再一起搬。
