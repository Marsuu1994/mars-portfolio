import {
  type Article,
  ArticleBlockKind,
  heading,
  paragraph,
  steps,
} from '../article';
import {Drawing} from '../drawings';

/** MCP-Assisted Weekly Planner and Tracker, as the owner decided its text */
export const MCP_PLANNER_ARTICLE: Article = {
  body: [
    paragraph(
      'Every week I plan with Claude. We talk through the week, one round after another, until the plan feels right. Then I say OK, and Claude puts it on my board in Mars Workbench, my weekly planner. After that I just open the app and track.',
    ),

    heading('How it works today'),
    paragraph(
      'The app itself has no AI in it. It exposes an MCP server, so the AI client I already use can read my planner and write to it. A planning session goes like this:',
    ),
    steps(
      '**I start the conversation.** “Let’s plan my week.”',
      '**Claude reads.** It pulls the planning guide and my data from the app: this week, last week, my habits, my projects and my one-off tasks.',
      '**We discuss.** It recaps last week and asks what this week is for. I answer, it proposes, I push back. This takes as many rounds as it needs.',
      '**I say OK.** Claude shows me the list of everything it is about to change, and waits.',
      '**Claude does the chores.** It creates the plan, adds the project steps, and files the one-off tasks.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-planning-chat.webp',
      width: 1250,
      height: 1103,
      label:
        'The chat with Claude: a drafted week with a habit and the steps of two projects, waiting for my yes',
      caption:
        'We settle the plan in the chat. Claude shows the draft and waits.',
    },
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-planning-board.webp',
      width: 1151,
      height: 668,
      label:
        'The board in Mars Workbench, with the first three tasks of the new plan in Todo',
      caption: 'I say go ahead, and the plan is on my board.',
    },
    paragraph('Underneath, there are ten tools:'),
    {
      kind: ArticleBlockKind.Table,
      columns: ['What it does', 'Tools'],
      rows: [
        [
          'Read',
          '`get_planning_guide_before_everything`, `get_planning_context`',
        ],
        ['Plan the week', '`create_plan`, `update_plan`'],
        [
          'Keep habits and projects',
          '`update_habit`, `create_project`, `update_project`',
        ],
        [
          'Keep one-off tasks',
          '`create_one_off_tasks`, `update_one_off_tasks`',
        ],
        ['Save a thought to my journal', '`create_dump_entry`'],
      ],
    },
    paragraph(
      'Two of them read and eight write. None of them makes a decision. Deciding happens in the conversation.',
    ),

    heading('How planning evolved'),
    paragraph(
      'It didn’t start this way. Planning in Mars Workbench went through three stages in 2026: by hand in February, with an agent inside the app in June, and over MCP in October.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.PlanningStages,
      label:
        'Three stages, one under the other, with a red tag under whoever decides. By hand, February: I decide, fill in a form, and the plan goes onto the board in the app. In-app agent, June: it reads last week, decides, and hands me a finished plan to approve or comment on. MCP, October: I decide while I discuss the week with my AI client, which could be Claude, ChatGPT or Gemini, and it puts the plan onto the board in the app over MCP.',
    },

    heading('Stage one: by hand'),
    paragraph(
      'The first version was a form. I picked the tasks for the week, set how often each one repeats, and the app put them on the board. I didn’t think much about it at the time. I needed a plan, so I built a page to make one.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-planning-form.webp',
      width: 1280,
      height: 1740,
      label:
        'The planning form: a list of tasks to tick, each with how often it repeats, and a button to start the week',
      caption: 'The form, March 2026 (sample data).',
    },

    heading('Stage two: an agent inside the app'),
    paragraph(
      'Then I wanted AI to plan for me. I did my research first: RAG, the reflection pattern, all kinds of complex agentic systems. In the end I needed none of them. There was no pile of personal documents to search, and the agent didn’t even need tool calling. I put my planning history into the prompt, meaning my existing tasks and how last week went, and asked the model for a plan.',
    ),
    paragraph(
      'It came back as a set of cards. I could approve them, or write a comment and get a new version, round after round.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-in-app-agent.webp',
      width: 1280,
      height: 1182,
      label:
        'The AI Plan Assistant: five drafted tasks, a box to refine the plan, and a button to approve and create it',
      caption:
        'The in-app agent: a finished plan, and a button to approve it (sample data).',
    },
    paragraph(
      'It worked, and the plans looked good. That turned out to be the problem. Each round handed me a complete, polished plan, and I didn’t know what to do with it. What should I add? What should I remove? I had skipped the part where I figure out what I want, so all I could do was approve it or ask for another one.',
    ),
    paragraph(
      'It also knew very little about me. It saw which tasks I finished last week and which I didn’t, but not why. It didn’t know if I was traveling this week, or what my calendar looked like.',
    ),

    heading('Stage three: planning together'),
    paragraph(
      'Meanwhile, I was already talking to Claude about everything else. I realized I much prefer planning my week that way: we discuss it, one round after another, and somewhere along the way I find out what I really care about this week. The discussion is not a step before the plan. It is the planning.',
    ),
    paragraph(
      'Take one week in December. I told Claude I wanted to focus on my applications, and that I was away from Friday. It checked my calendar next to my planner, and came back with the time I really had: Tuesday night, Wednesday after 3 pm, and all of Thursday. Then it asked me two things. One school was due on Friday, so should it become a project? And did I want to keep all three habits this week? I kept the workout and dropped the other two.',
    ),
    paragraph(
      'An agent that only sees last week’s numbers can’t have that conversation. Claude has more to work with: my calendar, its memory of me, and our past conversations about whatever I’m busy with. The only thing it was missing was my planning data.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.PlanningContext,
      label:
        'What each one knows. The in-app agent: one small circle, my planning history. The MCP-assisted flow, with Claude, ChatGPT or Gemini: a large circle that holds the same planning history, plus my calendar, its memory and our past chats.',
      caption: 'Two solutions compared: the context each plans with.',
    },
    paragraph(
      'So instead of building a smarter agent inside the app, I opened the app up. In October, I exposed my planning data through MCP. Ten days later, I removed the in-app agent completely.',
    ),

    heading('Key takeaway'),
    paragraph(
      'The first agent took the wrong part of the work. It did the deciding, and left me to review. It saved the wrong kind of effort: the thinking. In the MCP flow, it’s the other way around. The thinking and the decisions stay on my side, and the chores go to the AI.',
    ),
    paragraph(
      'The form from stage one is still there, so I can always plan by hand. But what I want from AI is not a plan. It’s someone to think the week through with, who then takes care of the chores.',
    ),

    heading('Whose plan is it?'),
    paragraph(
      'The MCP flow does have a barrier. If I publish the app, a non-technical user has to connect it to their own AI before they can plan anything. An agent inside the app would be easier to start with.',
    ),
    paragraph(
      'Even so, I don’t want to bring the planning agent back, because I feel it would be harmful to human agency. As we hand more and more of our decisions to AI, who does the plan belong to?',
    ),
    paragraph(
      'So I would rather lower the barrier. My next step is to build a first-time user journey that helps people set up the MCP connector.',
    ),
  ],
  references: [],
};
