# Doc style ratchet

Status: awaiting owner review

> 语言：叙述用中文；文件名、命令、规则名保持英文，和 AGENTS.md、issue 一一对应。

回答 issue #22（Documentation style: plain and simple）里新加的一条：新写或改到的文档按 #22 的标准写，旧文档不一口气重写。

## 起因

- **触发**：#137 的 review 里，owner 指出 `test/README.md` 的一条 bullet 太长，要求改成 Markdown 的层级加 bullet point。
- **owner 想要的规则**：
  - 新写进 doc 的内容，必须按 Markdown 层级分层：意思按层次拆开，几样并列的东西用 bullet point。
  - 全部用大白话写。
  - 做成 ratchet：旧的不一口气改，但一段内容只要被更新，就按新标准重写。
- **和 #22 的关系**：
  - #22 已经定了写成什么样：短句、白话、标题分层、bullet 列表。
  - #22 的 "Done when" 是把所有文档一次重写完。
  - 这个 spike 只回答一件事：怎么让标准从现在起对新内容生效，并且一点一点推到旧内容上。

## 现状

- **规则在哪**：AGENTS.md › Documentation Style 已经有一条相近的："Docs and code comments are written for a person… When a description runs long and splits along its own structure, make it a list…"
- **问题**：
  - 这条是软建议（"when … runs long"），没有说"必须"。
  - 没有任何检查。写长了只能靠 owner 在 review 里抓。
- **仓库的既有做法**：
  - AGENTS.md › Adding a rule：和现有规则重叠的新规则，要改写原条，不另加一条。
  - 能用脚本查的规则放进工具里，规则文本只留一行指向它。

## 规则文本：改写现有那条

建议把 Documentation Style 里那条改成更硬的说法，大意：

- 一篇文档用标题分层，一个标题下只讲一件事。
- 几样并列的东西用 bullet，一项一行，写成 `名字: 说明`。
- 用大白话：短句，一句一个意思，主语明确，不堆从句和括号；术语第一次出现时当场解释。
- 新写的内容，和被改到的段落或 bullet，必须符合这些；没改到的旧内容可以先不动。
- 附一个这个仓库里的坏例子和好例子：#137 改之前和改之后的 `test/README.md` 第 15 行，正好是一对。

## 怎么执行：三个选项

### 选项 A：只写规则，靠人和 reviewer 看

- **做法**：
  - 只改 AGENTS.md 的规则文本。
  - `write-spec-reviewer`、`implement-spec-reviewer` 的 brief 里指向这条规则，审查时顺带看文档改动。
- **优点**：
  - 零新代码，马上能用。
  - "大白话"这种判断只有人或模型做得了，这个选项正好覆盖。
- **缺点**：
  - 没有硬性检查，漏了就漏了，和现在差不多。
  - reviewer 只在改 spec 或 spec items 时才跑，纯文档 PR 没人看。

### 选项 B：CI 脚本，只查改到的段落（ratchet）

- **做法**：
  - 新脚本 `scripts/check-doc-shape.mjs`，加进 `ci.yml`，本地命令 `npm run check:docs`。
  - 拿这个 PR 相对 `main` 的 diff，只看新增或改动的行。
  - 找出这些行所在的段落或 bullet，按"形状"检查：
    - 一个段落或 bullet 超过某个长度（比如 300 字符），报错；
    - 一句话里的逗号、分号、括号超过某个数，报错；
    - 一个标题下连续两段以上纯文字，没有 bullet 也没有子标题，报警告。
  - 跳过：代码块、表格、引用块（`>`）。
- **优点**：
  - 天然就是 ratchet：旧文档不碰就不报；碰到哪段，哪段就必须达标。
  - 和仓库现有的 `check:themes`、`check:spec` 一个路子，CI 挡得住。
- **缺点**：
  - 只能查"形状"，查不了是不是大白话。
  - 阈值要调：太紧会误报，太松抓不到。
  - 改一个错别字也会触发整段重写。这正是 ratchet 想要的，但小 PR 会因此变大一点。

### 选项 C：A + B（推荐）

- **做法**：
  - B 的脚本管"形状"：长度、分层、bullet。
  - A 的 reviewer 管"白话"：读起来像不像说话。
  - 规则文本一处，脚本和 reviewer 都指向它，不抄规则。
- **为什么推荐**：
  - 能机器查的交给机器，CI 挡住最常见的问题（就是 #137 那种一大坨）。
  - 机器查不了的交给 reviewer，不需要 owner 每次自己抓。

## ratchet 的粒度

- **按段落或 bullet 算（推荐）**：改到一行，就要求这一行所在的那一段或那一条 bullet 达标。
- **按整节算**：改一行就要重写整个标题下的内容。太容易把小 PR 拖大。
- **按整个文件算**：等于一次重写，就不是 ratchet 了。

## 哪些地方豁免

- `reviews/`：规则要求原样引用 owner 的评论，不能改写。
- `design/specs/`：有自己的 spec v2 格式和 `check:spec`。需要确认两套规则不冲突，或者先豁免。
- `design/brainstorm/`、`design/mockup/`：不是正式文档。
- `design/spike/archived/`：冻结的历史文档，不再改。
- 代码注释：#22 管它，但 Markdown 脚本查不到。先只靠规则文本和 reviewer。

## 实施计划（按选项 C）

1. 改 AGENTS.md › Documentation Style 那条规则：写成上面"规则文本"的样子，附 #137 的坏例子和好例子。
2. 写 `scripts/check-doc-shape.mjs` 和它的单测，覆盖：长段落、长 bullet、跳过代码块和表格、只查 diff 里的行。
3. 加进 `package.json`（`check:docs`）和 `.github/workflows/ci.yml`。阈值先放宽，跑一阵再收紧。
4. 让 reviewer agents 的说明指向这条规则，审查时看文档的白话程度。
5. AGENTS.md › Version Control › Before every push 的命令列表里加上 `check:docs`。

## 待 owner 决定的问题

1. 选哪个：A、B，还是 C？
2. ratchet 按段落或 bullet 算，可以吗？
3. 阈值先用多少？建议：一段或一条 bullet 最长 300 字符。
4. `design/specs/` 先豁免，还是现在就一起管？
5. 这件事作为 #22 的一部分做（#22 的 "Done when" 改成：规则加检查从现在生效，旧文档随改随重写），还是 #22 原来的一次性全部重写也保留？
