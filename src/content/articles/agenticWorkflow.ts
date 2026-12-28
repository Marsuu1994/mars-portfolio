import {
  type Article,
  ArticleBlockKind,
  heading,
  list,
  paragraph,
  quote,
} from '../article';
import {Drawing} from '../drawings';

/** Autobiographical Agentic Workflow, as the owner decided its text */
export const AGENTIC_WORKFLOW_ARTICLE: Article = {
  body: [
    paragraph(
      'Autobiographical design is a first-person method from human-computer interaction: “design research drawing on extensive, genuine usage by those creating or building the system” ([Neustaedter & Sengers, 2012](https://doi.org/10.1145/2317956.2318034), p. 514). I build Mars Workbench, my weekly planner, and I use it every day. The agentic part is that I build it with Claude.',
    ),
    paragraph(
      'The smallest example I have is the evolution of my kanban board.',
    ),

    heading('An idea from work'),
    paragraph(
      'At first I just followed Jira: to do, in progress, done. When I designed my own board, I copied the shape I knew. In February 2026, I landed the first version of Mars Workbench with Claude. It’s a kanban with three columns: Todo, In Progress and Done. It looked right, because it looked like the Jira board I used day to day.',
    ),
    paragraph(
      'It only supported one kind of task at first. I made a template and gave it a frequency, so many times a day or so many times a week, and the app generated the task instances from it. Every task also had points. It mapped almost one to one to Jira: a task was a ticket, with a status and story points, and making the weekly plan was just agile sprint planning.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.JiraMapping,
      label:
        'Four pairs, from Jira on the left to my app on the right: a ticket became a task, a status became a column, story points became task points, and sprint planning became the weekly plan.',
    },

    heading('Put on my builder hat'),
    paragraph(
      'Then Claude and I built it together. The workflow was: I describe my idea, and Claude draws a mockup. I didn’t really know design at the beginning, because I had mostly been an engineer and never studied it systematically. Luckily our example was clear enough, we could basically just follow Jira. Once the mockup was final, Claude did the coding too, and I relied on my engineering expertise to guard the quality, making sure it was built the way I asked and to my code taste. We got it running locally first, then deployed it, and an end-to-end application landed.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-board-february.webp',
      width: 1360,
      height: 1093,
      label:
        'The first design of the board, with three columns: Todo, In Progress and Done',
      caption:
        'The first design, February 2026: three columns, borrowed from work',
    },

    heading('Put on my user hat'),
    paragraph(
      'Then I started to really use my app. At the beginning I used the board to prepare for my interviews and for the things I wanted to do in my free time. While using it, I slowly noticed a problem, or a pain point: I almost never touched In Progress. At first I still remembered to use it now and then. But slowly I found out my habit is to open the app and line up a batch of tasks, and the next time I open it, some task is finished and goes straight to Done.',
    ),
    paragraph(
      'So I took a closer look at why. In Jira, the column makes sense, because a task runs for days, or a teammate needs to know who has it. My habits are neither. I line up a batch, then I finish a batch. I rarely remembered to move a card to the middle, so the column gave me one more step and told me nothing.',
    ),
    paragraph(
      'This is only one example. The more I used the app, the more I found. Task points were completely useless to me too. Drag and drop was really hard to use on mobile, and it took a lot more engineering workarounds. (Yes, I made a PWA version, as I realized I can’t always be with my laptop.) I also found a lot of new needs. I don’t only need to track the fixed things I repeat. There are also tasks that come in a series and belong together in a project, and there are one-offs.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.PainPointsAndIdeas,
      label:
        'Six sticky notes under the title Pain points and ideas, both mixed together. Pain points: never use In Progress, task points tell me nothing, dragging is hard on a phone. Ideas: a mobile version, projects and one-offs, renovate the progress bar. More to come.',
    },

    heading('Product iteration'),
    paragraph(
      'Updating an app that has only one user is easy. It doesn’t need a PM to do market and user research (actually, I was doing the research), and I don’t need to pitch a request to a manager and then go through all kinds of cross-team collaboration. So these observations, pain points and new ideas slowly got improved and landed, one by one. Here are a few of them. There are many more I won’t go into.',
    ),
    paragraph('**From new idea to new feature**'),
    list(
      '**Task types:** from one single type to habit, project and one-off.',
      '**Dump:** a place to journal.',
      '**Planning:** from planning by hand, to an agent inside the app, to MCP. See [MCP-Assisted Weekly Planner and Tracker](/details/mcp-planner).',
    ),
    paragraph('**From pain point to fix**'),
    list(
      '**In Progress:** gone.',
      '**Task size:** useless to me, so it came off the card completely, and the whole task card was redesigned.',
      '**Progress tracking:** it wasn’t informative, so it became the familiar rings, like Apple’s.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-board-now.webp',
      width: 921,
      height: 583,
      label: 'The board today, with two columns: Todo and Done',
      caption:
        'The board today, with all these changes and more, tailored to my routine so I can live with it day to day',
    },

    heading('What I learned about myself'),
    paragraph(
      'The benefit of this workflow is that I learned myself better as a user. Through all this product simplification, I understood that I’m highly sensitive to the friction of tracking. A lot of my later effort went into getting rid of my earlier designs, or converting them into a more meaningful format.',
    ),
    paragraph(
      'The researchers behind autobiographical design found something similar when they interviewed designers who work this way. Using your own system shows you what really matters. As Saul Greenberg told them, “The things you see when you use it yourself are the big things” (Neustaedter & Sengers, 2012, p. 518). And once he saw something, a design change “could be done in a few days or less” (p. 517). Another designer, Tom Erickson, worked hard on something he wanted for himself, then learned it “wasn’t really useful in the way that I thought” (p. 519). For me, that was In Progress.',
    ),
    paragraph(
      'It’s kind of a co-evolution, for both me and my agent. As I know myself better, I put in more and more customized rules dedicated to my preferences, and Claude follows them. One of them is about minimalism:',
    ),
    quote(
      'Only the necessary elements, and one element per meaning. […] if removing an element loses nothing, remove it.',
    ),
    paragraph(
      'Over time, I’ve developed my own core design principles and a design language that is constantly improving. That is the biggest gain I’ve recognized through working with Claude. Underneath, the app has also helped me achieve my personal goals, like the habit of going to the gym, and starting to read and journal.',
    ),

    heading('What one user can’t tell me'),
    paragraph(
      'However, this workflow does have some limitations. First, it’s only an n = 1 sample. It works well on me, but I’m not sure about other users. The paper says the same: this method alone can’t “produce results known to be generalizable to a broader community of users” (Neustaedter & Sengers, 2012, p. 518). So a real-world deployment would be great, and this is actually my goal for next year: to publish the app.',
    ),
    paragraph(
      'And as the app is so tailored to myself, there must be a lot of blind spots if I want to publish it to other users. Steve Whittaker, one of the designers in the paper, calls it getting “lost into a particular way of thinking about the problem” (p. 519). But on the other hand, I can’t serve a perfect product that suits everyone. The first and primary user is always myself, so the app must first meet my own requirements.',
    ),
  ],
  references: [
    'Neustaedter, C., & Sengers, P. (2012). Autobiographical design in HCI research: Designing and learning through use-it-yourself. In *Proceedings of the Designing Interactive Systems Conference (DIS ’12)* (pp. 514–523). ACM. [https://doi.org/10.1145/2317956.2318034](https://doi.org/10.1145/2317956.2318034)',
  ],
};
