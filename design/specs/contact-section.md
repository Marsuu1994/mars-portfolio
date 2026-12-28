# Contact section (/#contact)

## Context

- Contact section: the last section of the home page. Its link in the header reads **Contact**. The page around it, with its header's section links and its rail on the right on desktop, is in `design/specs/home.md`; its header, sheet, fireworks and themes are in `design/specs/common/page-skeleton.md`.
- Section - parts, from top to bottom:
  - Title: **Contact**.
  - Tagline: **Write me a letter.**, one line under the title.
  - Contact lines: three ways to reach Mars, **Email**, **LinkedIn** and **GitHub**.
- Contact line: a name and, below it, an address you can click.

## Section

- **CT-1** Contact shows, from top to bottom: its title, its tagline, and the three contact lines.
- **CT-2** The three contact lines, in this order: **Email**, **LinkedIn**, **GitHub**. Each shows its name with its address below it.
  - **CT-2-1** desktop: the three sit side by side in one row;
  - **CT-2-2** phone: one line under the other.
- **CT-3** Contact is at least 60% of the window tall, with its content halfway down it. When its content is taller, Contact is as tall as its content.
- **CT-4** The three addresses, shown and opened: **cljmars@gmail.com**, **linkedin.com/in/liangjun-chu** and **github.com/marsuu1994**.

## Motion

- **MO-1** An address's underline (A3) shows and goes at once, with no fade.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Write to Mars | click the Email address | the mail app opens a new email to that address |
| A2 | Visit Mars's profile | click the LinkedIn or GitHub address | that profile opens in a new tab, and the page stays open in its own tab |
| A3 | See that an address can be clicked | point at an address, on desktop | the address is underlined (MO-1); on a phone nothing changes |

## Rules

- **R1** Only the addresses can be clicked; a contact line's name can't.
- **R2** An address is text you can select and copy.

## Journeys

- **J1 Reaching Mars - desktop**:
  - **J1-1** click **Contact** in the header: the page scrolls to the bottom, to Contact
  - **J1-2** point at the GitHub address (A3): it's underlined
  - **J1-3** click the GitHub address (A2): GitHub opens in a new tab, and the page stays where it was
  - **J1-4** click the Email address (A1): a new email to Mars opens in the mail app
- **J2 Reaching Mars - mobile**: J1 on a phone, with the same steps, except:
  - **J2-1** point at the GitHub address: nothing changes on a phone (A3), so this step is left out
