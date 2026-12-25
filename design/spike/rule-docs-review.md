# Rule docs review: AGENTS.md, agents, skills

Status: decided · awaiting the fix PRs

> 语言：叙述用中文；文件名、命令、标题和原文引用保持英文，和仓库一一对应。

## 起因

- **范围**：每个 session、每个子 agent 都会加载的文书：`AGENTS.md`、`.claude/agents/`、`.claude/skills/`、`.claude/context/`、`.claude/hooks/`。
- **查什么**：规则对不对、放的位置对不对。文风由 `.claude/rules/common/doc-style.md` 和 `doc-reviewer` 管，这里不查。
- **基准**：`main`@`2b40ed0`。下面每一条都对照这个版本核实过，已经解决的不再列出。

## 摘要

骨架是对的，命令、脚本、CI job 都真实存在。还没解决的问题集中在四类：

1. **文件之间直接矛盾**：handoff 的分支名、推送前跑哪些检查、什么改动跑两个 spec reviewer。同一个 session 会读到两条相反的规则。
2. **Workbench 拷来的残留**：`ui-verifier` 的触发条件和例子、`ui-design` 的部件名、8 个文件头的 "no Design Console"。
3. **同一条规则写在几处**：reviewer 的 brief、mockup 规则、新 UI 的三步顺序、字体、图。
4. **流程空档**：被改错的旧条目（touched item）和 *(bug)* 条目，没有 skill 负责。

修复分四个 PR（› 修复 PR）。13 道题都已回答，答案和讨论中新定的事都在 › 已定。

## 发现：错的

会让 agent 做错事，或说了不真实的事。

### 1. handoff 的分支名和 Branch names 冲突

- **位置**：`design-handoff/SKILL.md` › Rules for every session › Branches；`AGENTS.md` › Version Control › Branch names。
- **skill 说**："each set as the child's outcome branch when it is started, so it is the branch the child's system prompt names (AGENTS.md › Version Control)"。
- **AGENTS.md 说**："A cloud session never uses the branch name its system prompt fixes"。
- **后果**：子 session 两条都读到。skill 的指针指向的，正是反对它的那条。
- **建议**：`Branch names` 加一个例外，带 outcome branch 启动的子 session 用它。skill 的指针改成指向这个例外。（第 1 题）

### 2. `ui-verifier` 的触发条件和例子是 Workbench 的

- **位置**：`.claude/agents/ui-verifier.md` › description 和 › The brief。
- **现在**：description 说 "new or changed scenario tabs and play steps"、"the scenario pages and tabs to open"。站点没有 scenario tab。
- **现在**：例子是 "the badge row wraps and the size chip stays right-aligned"，站点没有这些部件。
- **和 AGENTS.md 不一致**：`UI Workflow` 的触发条件是 "A layout change (wrapping, overflow, breakpoints), a new figure, or the owner's request"，description 里没有 figure。
- **建议**：括号删掉，只留 "when AGENTS.md › UI Workflow calls for a browser check"。"scenario pages and tabs" 改成 "the pages, widths and themes"。例子换成站点的。

### 3. `ui-verifier` 的 setup 在新容器里必挂

- **位置**：`.claude/agents/ui-verifier.md` › Setup 第 1 步。
- **现在**："If there is no `node_modules`, run `npm install`"。新容器里实跑报 `EBADDEVENGINES`，因为 npm 版本不对。
- **建议**：改成指向 `AGENTS.md` › Session start，那里写了先装 `package.json` 钉的 npm。

### 4. `write-spec` 说 spec 可以放在 design PR 里

- **位置**：`write-spec/SKILL.md` › 4. Report and hand off 第 2 条。
- **现在**："The spec lands with no code, on the design PR or a spec PR of its own (AGENTS.md › UI Workflow)"。
- **问题**：`UI Workflow` 没这么说。`Issues` 说的是三个 issue、各由自己的 PR 关闭。
- **同一条的后半句**重述了 `AGENTS.md` › Issues（谁关哪个 issue、问题跟着下一步走），可以只留指针。
- **建议**：删掉 "on the design PR or"，spec 只走自己的 spec PR。后半句只留指向 `AGENTS.md` › Issues 的指针。（第 4 题）

### 5. `change-spec` 的「四组」对不上

- **位置**：`change-spec/SKILL.md` › 5. Review and report。
- **现在**："Its description lists the items by the four groups of step 2"。step 2 的四组里有一组是 "Not an item"，它不是条目。
- **建议**：改成 "by the groups the reviewer's brief names: added, edited, deleted, touched"。

### 6. `implement-spec-reviewer` 的「已跑检查」清单走样

- **位置**：`implement-spec-reviewer.md` › The brief。
- **现在**："the checks the main session ran (lint, typecheck, the test suites, e2e when a page changed)"。
- **问题**：`Before every push` 还有 `format`、`knip`、`check:spec`、`check:docs`。
- **建议**：括号改成指向 `AGENTS.md` › Version Control › Before every push。

### 7. 「the site's own rules」说多了

- **位置**：`AGENTS.md` › Tooling。
- **现在**："ESLint owns correctness; the site's own rules live in `scripts/eslint/`:"，后面列了八条。
- **问题**：只有两条在 `scripts/eslint/`（destructuring、`firmPen`）。其余六条是 `eslint.config.mjs` 里配的现成规则。
- **建议**：改成 "ESLint owns correctness (`eslint.config.mjs`; the site's own rules in `scripts/eslint/`):"。

### 8. hook 里的 workaround 没按规则标

- **位置**：`.claude/hooks/reviewerCommands.mjs` 文件头注释。
- **现在**："in a cloud session, Claude Code 2.1.333 never ran a hook declared there"。
- **问题**：这是绕开 Claude Code 的问题。`AGENTS.md` › Coding Conventions › General 要求这类注释以 `Workaround (<whose>):` 开头。
- **建议**：改成以 `Workaround (Claude Code):` 开头。

## 发现：重复或矛盾

### 1. reviewer 的 brief 还写在 description 和 skill 里

- **已经定了**：brief 的家是 agent 正文 › The brief（`doc-style.md` › JOB-6、JOB-10）。
- **还没跟上**：三份 description 仍把 brief 写一遍，长度超过 600 字符上限。
  - `change-spec` 1,033，`implement-spec-reviewer` 1,015，`write-spec-reviewer` 817。
  - `check:docs` 只查改到的块，所以现在没有报红。
- **还没跟上**：`write-spec`、`change-spec`、`implement-spec` 的 Review 步骤也各写一遍 brief，而且版本不一样。
  - `change-spec` 给 `write-spec-reviewer` 的 brief 少了 "the owner's answers that aren't in the review log yet"。
  - `implement-spec` 给 reviewer 的 ID 只有 "built and removed"，agent 那边是 "built, removed, edited, touched or audited"。
- **建议**：description 只写做什么、什么时候用；skill 只写这次要填的值，再指向 agent › The brief。

### 2. 推送前跑哪些检查，两处说法相反

- **`Tooling` 说**："Run all but Playwright before pushing"。
- **`Before every push` 说**：`check:themes` 只在 CSS 变量变了时跑，e2e 在页面变了时跑。
- **建议**：以 `Before every push` 为准。`Tooling` 只写一句指过去。（第 3 题）

### 3. 「complex task」两处定义不一样

- **`AGENTS.md` › Spike first**："several PRs, a new kind of page or content, a new dependency, or a choice with real tradeoffs"。
- **`design/spike/README.md`**："several PRs, a data-model change, a new tool surface, or a choice with real tradeoffs"。
- **问题**：spike README 的 "data-model change, a new tool surface" 是 Workbench 的说法，站点没有数据层。
- **建议**：定义只留在 `AGENTS.md` › Spike first，spike README 指过去，并删掉 Workbench 的说法。（第 2 题）

### 4. 「两个 spec reviewer 都跑」和 write-spec 的流程矛盾

- **`AGENTS.md` › Subagents 末句**："A change that touches a spec's items runs both reviewers before the push"。spec 提醒 hook 也这么说。
- **`write-spec`** 只跑 `write-spec-reviewer`。它的 PR 只加 *(pending)* 条目，没有代码和测试给 `implement-spec-reviewer` 审。
- **建议**：末句改成只改 spec 跑 `write-spec-reviewer`，只建条目跑 `implement-spec-reviewer`，spec 和代码在同一个 PR 里改时两个都跑。hook 的提醒文字跟着改。（第 5 题）

### 5. handoff 自己合并 design PR，AGENTS.md 没记这个例外

- **`design-handoff`** › Main session 第 2 步："The owner asking for the handoff is the ask to merge it"。
- **`AGENTS.md` › Version Control › Merge**：只在 owner 说「合并」时合并。
- **问题**：例外只写在 skill 里，没加载这个 skill 的 session 读不到。
- **建议**：`Merge` 加半句 "or asks for a design handoff (the `design-handoff` skill)"。

### 6. 两个 review 循环的轮数不同

- **`write-spec`** › 3. Review："run the reviewer again after every change to the spec, however small … until it passes"，没有上限。
- **`implement-spec`** › 4. Review："A change gets three rounds at most"。
- **建议**：write-spec 也设最多三轮，三轮后还没过的写进报告。（第 6 题）

### 7. mockup 规则写在三处

- **「建完就删 mockup」**：`AGENTS.md` › UI Workflow › Build it exactly、`design/README.md` › Mockups、`implement-spec` › 3. Build 各一遍。
- **「PR 描述和回复里给 raw.githack 链接」**：`AGENTS.md` › UI Workflow 的 Design 条和 `design/README.md` › Mockups 各一遍。
  - 「回复里也给链接、不把文件发进对话」只在 AGENTS.md 有，搬家时要一起搬。
- **建议**：只留在 `design/README.md` › Mockups，其余指过去。

### 8. 新 UI 的三步顺序讲了三遍

- **位置**：`AGENTS.md` › Issues、`AGENTS.md` › UI Workflow、`design/README.md` › Mockups。
- **注意**：`Issues` 那句还带两样别处没有的："each closed by its own PR"，和 "The open questions a step leaves travel on the next step's issue"。
- **建议**：`Issues` 只留 label 和这两样，顺序指向 `UI Workflow`；design README 那句删掉。

### 9. 图、字体、`design/` 子目录各写了两遍

- **图**：`AGENTS.md` › Page structure 里 "Content names a drawing by its key, and `site/drawings/` draws it"，drawings README 开头几乎原样写了一遍。建议 AGENTS.md 删掉这句。
- **字体**：`AGENTS.md` › Page structure 的 "the fonts (`public/fonts/`, each with its licence)"，`design-language/README.md` › Type 写得更全。建议 AGENTS.md 删掉。
- **`design/` 子目录**：`AGENTS.md` › Project Structure 的树和 `design/README.md` 的表都列。
  - design README 的表没有 `common/`，要先补上，再把 AGENTS.md 的树停在 `design/` 一行。

### 10. handoff 重述 Remote sessions

- **位置**：`design-handoff` › Rules for every session › Each child session owns its PR。
- **现在**："it subscribes to the PR's activity, gets CI green, and handles the owner's reviews and logs them by `reviews/AGENTS.md`"。
- **问题**：`AGENTS.md` › Version Control › Remote sessions 和 `reviews/AGENTS.md` 已经写了。
- **建议**：只留指针。

## 发现：空档

### 1. 被改错的旧条目，mockup 流程里没人找

- **家**：`design/specs/README.md` › Items and IDs："A change edits, too, every built item whose words it makes wrong or narrower"。
- **问题**：只有 `change-spec` 会去找这类条目（touched item）。`write-spec`、`implement-spec` 都不提。
- **建议**：`write-spec` › 2. Write 加一步，按 `change-spec` 的办法找出被改错的旧条目，标 *(removing)*，再写新条目 *(pending)*。（第 7 题）

### 2. `*(bug)*` 条目没有 skill 负责修

- **家**：`design/specs/README.md` › Items and IDs 定义了 *(bug)*："built but wrong, held by an `it.fails`"。
- **问题**：修一个 bug 条目，要去掉标记、把 `it.fails` 改回 `it`。没有一个 skill 的 description 覆盖这件事。
- **建议**：`change-spec` 的 description 和步骤 2 加一组 Fixed：把一个 *(bug)* 条目修对。（第 8 题）

### 3. 只有一类文件需要的规则还写在 AGENTS.md

- **mockup 链接**：`UI Workflow` 的 Design 条，见 › 重复或矛盾 › 7。
- **只处理已提交的 review**：`Version Control` › Act on submitted reviews only。只有处理 review 时需要，应搬进 `reviews/AGENTS.md`。
- **拷贝来源的规则**：`AGENTS.md` 开头的引用块写着 "Every file copied from `mars-workbench` says so at its top"。这是规则，不是注释，应放进 `Adding a rule` 或单独一节。
- **README Current State 的写法**：`Before every push` 第 2 步细到状态文字怎么写。只有 `README.md` 需要，细节应搬到 `design/README.md` › App README。
- **建议**：直接搬进 `.claude/rules/`，带 `paths:` 和 ID，AGENTS.md 只留指针。（第 13 题）

### 4. `write-spec-reviewer` 没有只读 hook

- **现在**：`reviewerCommands.mjs` 按 agent 列名单，管着 `implement-spec-reviewer` 和 `doc-reviewer`。
- **问题**：`write-spec-reviewer` 也有 Bash，只靠 description 里的 "never edits"。
- **建议**：在 hook 的名单里加一行，`write-spec-reviewer` 只许跑 `git diff`、`git show`、`git log`、`npm run check:spec`。（第 9 题）

### 5. `implement-spec-reviewer` 的 audit 模式没人调用

- **现在**：description 写 "or to audit the tests already holding a spec's items"，正文为它写了两处特例。
- **问题**：没有 skill、也没有 AGENTS.md 的规则会触发 audit。它让 brief 更长。
- **建议**：删掉 audit 模式，description 和正文里的特例一起删。（第 10 题）

### 6. spec 提醒 hook 在第一次「读」时就用掉了

- **位置**：`.claude/hooks/specChangeReminder.mjs`。
- **现在**：任何提到 `design/specs/` 的 shell 命令都会触发，包括 `grep`、`cat`。每个 session 只提醒一次。
- **后果**：第一次读 spec 时提醒就用完了，真正改的时候不再出现。
- **建议**：低优先级。改成等第一次 Edit/Write 再记「已提醒」，或者不改：提醒文字本身说了 "Only reading a spec needs neither"。

## 发现：Workbench 残留

- **`ui-verifier`**：见 › 错的 › 2。
- **`ui-design` › 2. What exists**："the same card faces, kind colours and signals"。站点没有这些部件，建议换成 section、display box、drawing。同一节的 `design/specs/<feature>.md` 改成 `<page>`。
- **8 个 `.claude/` 文件头**：三个 skill、三个 agent、两个 context 的开头都写 "the site has no Design Console"。站点从来没有它，对读者是噪音。建议只留 "Adapted from `mars-workbench`@`<commit>`"。
- **`design/spike/README.md`**：除了 › 重复或矛盾 › 3 的定义，Shape 一节的例子也是 habit、project、`create_plan`。

## 和 `.claude/rules/` 的关系

这一节这次不做：规则先留在 `AGENTS.md` 和各 README，编 ID 记在 #162（› 已定 › 规则 ID）。

- **reviewer 按规则 ID 判**：`doc-style.md` › JOB-11 已经定了。`doc-reviewer` 已经这样做，两个 spec reviewer 还没有。
- **`write-spec-reviewer` 的标准**：`design/specs/README.md`，约 2,700 词，没有 ID。要搬成 `.claude/rules/common/specs.md`，每条加 ID。
- **`implement-spec-reviewer` 的标准**：散在五处，`test/README.md`、`AGENTS.md` › Page structure、› Coding Conventions、› UI Workflow、`design-language/README.md`，都没有 ID。
  - agent › Check 里它「自己查」的四条规则，也要加 ID，搬进 tests 规则。
- **自动加载靠不住**：子 agent 不一定加载 `.claude/rules/`，所以 reviewer 的 › Read 要把规则文件一份份列出来。
- **`ui-verifier`** 不需要改造。它判的是 brief 里的检查句，不依据仓库规则。

## 修复 PR

四个 PR 依次做，前一个合并后再开下一个，都写 `Refs #22`，改到规则文书时都过 `doc-reviewer`。分支用 › 已定 › 分支名 的前缀。

1. **`harness/pr-flow`：工作怎么流转**
   - 分支前缀表写进 `AGENTS.md` › Branch names；handoff 不再设系统提示里的分支（› 错的 › 1）。
   - PR 的形状写进 `UI Workflow`；`write-spec` 删掉「spec 可以放在 design PR」半句（› 错的 › 4）。
   - `change-spec` 改名 `spec-and-build`，12 个文件里的 25 处引用跟着改。
   - 两个 spec reviewer：删掉 `Subagents` 末句；提醒 hook 只在编辑时提醒，文字跟着改（› 重复或矛盾 › 4，› 空档 › 6）。
   - 合并：owner 同意才合并，handoff 是例外，`design-handoff` 第 2 步跟着改；`Merge` 第 1 步改成 GitHub 拒绝就停（› 重复或矛盾 › 5）。
   - 删掉 "Never commit or push to `main`" 和 "A PR does one thing"。
2. **`harness/issues-labels`：issue 和 label**
   - `AGENTS.md` › Issues：一个想法一个 issue，`Closes` 和 `Refs`，合并后查 issue（› 重复或矛盾 › 8）。
   - 合并后在 GitHub 上改 label，并开 /details gallery 的 `idea` issue。
3. **`harness/skills-agents`：skill 和 agent**
   - `ui-verifier` 的触发条件、例子和 setup（› 错的 › 2、3）。
   - `spec-and-build` 的「四组」，`implement-spec-reviewer` 的已跑检查清单（› 错的 › 5、6）。
   - `reviewerCommands.mjs` 标 `Workaround (Claude Code):`，`write-spec-reviewer` 加进只读名单（› 错的 › 8，› 空档 › 4）。
   - brief 只写在 agent › The brief，三份 description 压到 600 字符以下（› 重复或矛盾 › 1）。
   - write-spec 最多三轮，并找被改错的旧条目；`design/specs/README.md` 那句改写（› 重复或矛盾 › 6，› 空档 › 1）。
   - handoff 不再重述 Remote sessions；删掉 audit 模式；`ui-design` › 2 的 Workbench 部件名（› 重复或矛盾 › 10，› 空档 › 5）。
4. **`harness/one-home`：AGENTS.md 和各 README**
   - 新建 `scripts/README.md`，收下 ESLint 清单和 Destructure；`Tooling` 缩短；加 `npm run check`；`Commands` 只留五条（› 错的 › 7）。
   - `Before every push`：第 2 步指向 `README.md` 里的注释，第 3 步改写，第 4 步缩成一句（› 重复或矛盾 › 2）。
   - "Act on submitted reviews only" 搬进 `reviews/AGENTS.md`；删掉 `design/README.md` › App README（› 空档 › 3）。
   - `Spike first` 加「先问 owner」，spike README 删掉清单；`UI Workflow` 瘦身，mockup 规则改成指针（› 重复或矛盾 › 3、7）。
   - Project Structure 的树、`design/README.md` 的表、图和字体两句（› 重复或矛盾 › 9）；`doc-style.md` 加「文件夹的 AGENTS.md」一行。
   - component 和 workaround 两条改写。
   - 删掉 `AGENTS.md` 开头的引用块，和其余 26 个文件里的 "Adapted from `mars-workbench`@…"。

不在这四个 PR 里：删 `design/brainstorm/` 另开 thread；规则编 ID 在 #162；design language 在 #165；spike skill 在 #164；公用 harness 在 #166。

## 待你决定

都已回答，答案见 › 已定。

已经定了：reviewer 的 brief 放在 agent 正文 › The brief。

1. **handoff 子 session 的分支名**
   - a. `Branch names` 加例外：带 outcome branch 启动的子 session 用它。推荐，因为 build 要叠在 spec 上，分支名得事先知道。
   - b. handoff 不设 outcome branch，子 session 自己起名，再报给父 session。
2. **「complex task」的定义放哪**
   - a. `AGENTS.md` › Spike first，spike README 指过去。推荐，因为每个任务开始时都要判断，而 AGENTS.md 每次都加载。
   - b. `design/spike/README.md`，AGENTS.md 只留指针。
3. **推送前检查以哪处为准**
   - a. `Before every push`，`Tooling` 只指过去。推荐。
   - b. `Tooling`，`Before every push` 只写「跑 › Tooling 的检查」。
4. **spec 能不能放进 design PR**
   - a. 不能，删掉 `write-spec` 的那半句。推荐，和「三个 issue、三个 PR」一致。
   - b. 能，写进 `UI Workflow` 当例外。
5. **什么改动跑两个 spec reviewer**
   - a. 按 skill 分：只改 spec 跑 `write-spec-reviewer`，只建条目跑 `implement-spec-reviewer`，spec 和代码在同一个 PR 里改才两个都跑。推荐，和三个 skill 现在的做法一致。
   - b. 保持「都跑」，write-spec 也要跑 `implement-spec-reviewer`，虽然它没有代码可审。
6. **write-spec 的 review 轮数**
   - a. 最多三轮，剩下的写进报告。推荐，和 implement-spec 一致。
   - b. 不设上限。
7. **mockup 流程里被改错的旧条目**
   - a. write-spec 找出来，标 *(removing)*，再写新条目 *(pending)*。推荐，因为 spec 要在建之前定下来。
   - b. implement-spec 建的时候直接改。
8. **`*(bug)*` 条目归谁**
   - a. 并进 `change-spec`，加一组 Fixed。推荐，它同样是没有 mockup、一个 PR 改完的改动。
   - b. 等出现第一个 bug 条目再说。
9. **`write-spec-reviewer` 加只读 hook**
   - a. 加，只许 `git diff`、`git show`、`git log`、`npm run check:spec`。推荐，现在只是名单里加一行。
   - b. 不加，靠 description 里的 "never edits"。
10. **`implement-spec-reviewer` 的 audit 模式**
    - a. 删掉。推荐，没有调用方，还让 brief 更长。
    - b. 留着，在 `implement-spec` 或 `AGENTS.md` › Subagents 写明什么时候用。
11. **`Page structure`、`Coding Conventions` 搬进 `.claude/rules/code.md`**
    - a. 搬，`paths:` 是 `src/**`，AGENTS.md 只留指针。推荐，只有改代码时才需要，AGENTS.md 能短约 750 词，`implement-spec-reviewer` 的标准也能全部有 ID。
    - b. 留在 AGENTS.md，每个任务都加载。
12. **索引表和规则文件的 `paths:` 怎么对上**
    - a. CI 核对：表还是人写的，每行要和某个规则文件的 `paths:` 对上，反过来也一样。推荐，表里有给人看的说明，生成的表写不出来。
    - b. CI 从 `paths:` 生成整张表。
    - c. 不查，靠 `doc-reviewer`。
13. **只有一类文件需要的规则搬去哪**
    - a. 直接进 `.claude/rules/`，带 `paths:` 和 ID。推荐，免得先搬进 README、以后再搬一次。
    - b. 先进对应的 README，等那个 README 整体迁移时再一起搬。

## 已定

- **总方向**：规则暂时都留在 `AGENTS.md` 和各自的 README，不搬进 `.claude/rules/`，拆分以后再谈。所以第 11、13 题暂时不做，第 12 题跟着搁置。
- **› 错的 › 5、6、8**：按建议改。
- **› 重复或矛盾 › 2**：推送前跑哪些检查，以 `Before every push` 为准（第 3 题 a）。
- **› 重复或矛盾 › 6**：write-spec 也最多三轮（第 6 题 a）。
- **› 重复或矛盾 › 7、10**：按建议，用指针代替重复。
- **› 空档 › 1**：write-spec 也找被改错的旧条目（第 7 题 a）。
- **› 空档 › 4**：`write-spec-reviewer` 加只读 hook（第 9 题 a）。
- **› 空档 › 5**：删掉 audit 模式（第 10 题 a）。
- **拷贝来源**：删掉所有文件头的 "Adapted from `mars-workbench`@…"，以及 `AGENTS.md` 开头要求写它的引用块。
- **spike README 的 Workbench 例子**：不改。
- **分支名**（› 错的 › 1）：每个 session 都按任务自己起名，前缀是 PR 的类型，不带 `claude/`：`design/`、`spike/`、`build/`、`spec/`、`implement/`、`harness/`、`fix/`。`fix/` 是不碰 spec 条目的小改动，比如文案、样式。handoff 不再设系统提示里的分支。云端 session 推不带 `claude/` 的分支，已实测能推。
- **PR 的形状**（› 错的 › 4）：
  - 设计到定档是一个 design PR。spike 是一个 spike PR。
  - spec outline 不超过 20 行，新功能或改已有的都算：一个 PR，spec 和代码一起做。这个 skill 叫 `spec-and-build`，取代 `change-spec`，分支前缀用 `build/`。
  - outline 超过 20 行：handoff，spec PR 和 implement PR 各一个。
- **两个 spec reviewer**（› 重复或矛盾 › 4）：删掉 `AGENTS.md › Subagents` 的末句，上面两条已经管住了。`spec/` 只跑 `write-spec-reviewer`，`implement/` 只跑 `implement-spec-reviewer`，`build/` 两个都跑。提醒 hook 的文字跟着改。
- **合并**（› 重复或矛盾 › 5）：
  - `AGENTS.md › Merge` 改成「owner 同意合并」时合并。同意可以是「合并」、"merge" 或意思相同的话，session 自己判断，拿不准就问。
  - 再加一句例外：owner 要 handoff，就是同意合并 design PR。
  - `design-handoff` 第 2 步：不等 owner 同意就合 design PR，照 `Merge` 的第 1 到 3 步做，跳过第 4 步，不归档。
- **issue**（› 重复或矛盾 › 8，以及 `Version Control` 里关于 issue 的两处）：
  - 一个想法一个 issue，像 epic。design PR、spike PR、build PR 都挂在它下面。
  - 每个 PR 都写它涉及的 issue：做完的写 `Closes #n`，只做了一部分的写 `Refs #n`。
  - 写 `Refs #n` 的 PR 合并后，session 查这个 issue 是否都做完了。做完了就关掉，没做完就在 issue 上写还剩什么。
  - 改 harness 照旧先问 owner，`Version Control › A harness change` 不动。
- **label**：
  - 只留五个：`idea`（以后的想法，还没排期）、`design`（正在做的想法，从设计到建好）、`enhancement`、`harness`、`bug`。
  - `question` 改名成 `idea`。一个想法开始做时，它的 issue 从 `idea` 换成 `design`。
  - 删掉 `feature-spec`、`feature-implement`、`accessibility`、`doc-growth`，以及 GitHub 自带、从没用过的六个。
  - 改 label 的同时，开一个 `idea` issue：把 /details 做成 gallery，用数据库和后台页面动态添加 portfolio 的 display box。
- **`ui-verifier`**（› 错的 › 2、3）：留着，它已经在很多 PR 里用过。
  - description 的触发条件改成和 `UI Workflow` 一致，再加上动效、过渡、返回和滚动这类 spec 管不住的行为。例子换成站点的。
  - setup 第 1 步改成指向 `AGENTS.md › Session start`。
  - 不加「设备上的问题先请 owner 截图」这条。
  - 按 design language 的规则 ID 来判，记在 #165，等 design language 成形再做。
- **工具的说明**（› 错的 › 7）：`AGENTS.md › Tooling` 缩成两三句，指向新建的 `scripts/README.md`。它是 `scripts/` 的地图：每个检查查什么、CI 在哪跑、规则住在哪。ESLint 规则的清单从 AGENTS.md 删掉。
- **Commands**：加一条 `npm run check`，把推送前的七个静态检查串起来。Commands 只留 `dev`、`build`、`check`、`test`、`test:e2e`，其余的进 `scripts/README.md`。`Before every push` 第 4 步跟着缩成一句。
- **公用的 harness 仓库**：另一个项目，记在 #166，它链接了 mars-workbench 里已有的 spike。
- **工具已经管住的规则**：
  - `main` 的 ruleset `common-main` 现在要求 15 个 GitHub Actions 检查全绿才能合并，bypass 列表清空，owner 和 session 都不能绕过。
  - 删掉 `Version Control` 的 "Never commit or push to `main`"，ruleset 管着。
  - `Merge` 第 1 步删掉 "once CI is green on the PR's head and there is no conflict"，改成：GitHub 拒绝合并时，session 说明原因并停下。
  - `Coding Conventions › Destructure` 整条搬进 `scripts/README.md`，lint 管着。
  - 留着：命名、enum 的写法，"Act on submitted reviews only"。
- **hook**（› 错的 › 8，› 空档 › 6）：
  - spec 提醒 hook 留着，只在用编辑工具改 spec 文件时才提醒，提醒文字按上面「两个 spec reviewer」改。
  - 子 agent 文件头里的 hook 已经验证过：云端 Claude Code 2.1.353 上仍然不跑，新开的 session 也一样。`.claude/settings.json` 的做法留着，`reviewerCommands.mjs` 的注释标成 `Workaround (Claude Code):`。
  - 升级依赖前先搜 workaround：合进下面的 **workaround** 一条。
  - Claude Code 的 workaround 不设定时检查。
- **reviewer 的 brief**（› 重复或矛盾 › 1）：按建议。
  - description 只写 agent 做什么、什么时候用。
  - skill 的 Review 步骤指向 agent › The brief，只补这个 skill 自己才有的东西，不再抄一遍清单。
  - 修复 PR 改到的 brief，按 `doc-style.md` 重写。
- **规则 ID**（› 和 `.claude/rules/` 的关系）：这次不做。
  - `AGENTS.md`、`design/specs/README.md`、`test/README.md` 的规则编 ID，跟拆分 AGENTS.md 一起，记在 #162。
  - 同一处还记了：两个 spec reviewer 的报告每个判定写出规则 ID，并引用判的那一行原文，像 `doc-reviewer` 一样。
  - design language 的 ID 在 #165。
- **目录结构**（› 重复或矛盾 › 9，`AGENTS.md` › Project Structure）：
  - `design/` 有哪些子目录，只写在 `design/README.md` 的表里，表里补上 `common/`。`AGENTS.md` 的树里 `design/` 只留一行指针。
  - `scripts/` 等 `scripts/README.md` 建好后也只留一行指针。`.claude/` 那行只写职责，不列 skill 的名字。`src/` 保持展开。
  - 文件夹默认只有一个 README，人和 agent 都读。只有 README 的读者用不着 agent 规则时，才另拆一份 AGENTS.md，比如 `reviews/`。`doc-style.md` 的文档类型表补上「文件夹的 AGENTS.md」一行。
  - 图和字体：按建议，删掉 `AGENTS.md` › Page structure 里那两句。
  - `design/brainstorm/` 整个删掉，另开 thread 做。
  - `e2e/` 留在根目录，不搬进 `test/`。
- **UI Workflow 放哪**：不做成 skill，留在 `AGENTS.md`。只留它独有的规则：先设计、后 spec、再实现的顺序，PR 的形状，浏览器检查是例外，按 mockup 一模一样地做。skill 和 `design/README.md` 已经写过的步骤改成指针。要不要挪去 `.claude/rules/`，由 #162 决定。
- **complex task**（› 重复或矛盾 › 3）：
  - 判断标准只留在 `AGENTS.md` › Spike first，因为 session 要先判断，才知道去不去 spike README。清单用站点版。
  - `AGENTS.md` › Spike first 加一句：owner 没说要开 spike 时，session 先问 owner 要不要写。
  - `design/spike/README.md` 开头删掉自己那份清单，不加指针。
- **`*(bug)*` 条目**（› 空档 › 2）：现在什么都不加（第 8 题 b）。标记留着，等出现第一个 *(bug)* 条目再定归哪个 skill。
- **ratchet 不会自动改写**（› 空档 › 1）：修复 PR 顺手改写 `design/specs/README.md` › Items and IDs 里 "A change edits, too, …" 那句。
  - After："When a change makes a built item wrong or narrower, the change edits that item too, even though nobody asked for it."
  - 接着一句："For example, an item says a motion never stops, and the change pauses the motion."
- **README Current State**（› 空档 › 3）：
  - 怎么写这一节，放进 `README.md` 里 `## Current State` 标题下面的一段 HTML 注释。
  - `Before every push` 第 2 步缩成一句："`README.md` › Current State: update it as the comment under its heading says."
  - 删掉 `design/README.md` › App README。
- **"Act on submitted reviews only"**（› 空档 › 3）：原样搬进 `reviews/AGENTS.md`。
- **`Before every push` 第 3 步**：留着，改写成 "If the change alters a rule or what a folder holds, update the doc that says so: AGENTS.md or that folder's README."
- **component 放哪**（`AGENTS.md` › 4）：不矛盾，改写成三句：

  > Each component has a file of its own, named after it (ESLint checks this). Components that belong together go in one kebab-case folder, named for the group. A small block that needs its parent's variables is a render function inside the parent, not a component.
- **workaround**（`AGENTS.md` › 5）：仓库里有 4 个。`Coding Conventions › A workaround is fine, but marked` 改成：

  > - **A workaround is the last resort**: code that only gets around someone else's bug.
  >   - Before writing one, the session tries a fix in its own code or a newer version of the dependency.
  >   - A new one goes under For Mars to confirm in the PR description, with what the session tried first.
  >   - Its comment opens with `Workaround (<whose>):`, says what breaks without it, and links the upstream issue if there is one.
  >   - Before upgrading a dependency, the session searches for `Workaround (<its name>` and deletes the ones the new version doesn't need.
- **`Merge` 第 4 步**（`AGENTS.md` › 6.1）：不改。GitHub 会自动删掉合并后的分支，session 不用删。
- **"A PR does one thing"**（`AGENTS.md` › 6.3）：整条删掉。PR 多大由 PR 的形状管，`implement-spec` 的「超过 30 条先问」留在 skill 里。
