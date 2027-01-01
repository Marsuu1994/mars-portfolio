import {ROLE_WORDS, type RoleWord} from '@/content/aboutSection';

/** How a run of an article's text is set */
export enum InlineStyle {
  Plain = 'plain',
  Bold = 'bold',
  Italic = 'italic',
  Code = 'code',
  Link = 'link',
  /** One of About's role words, in its own lettering */
  Role = 'role',
}

interface TextRun {
  style: Exclude<InlineStyle, InlineStyle.Link | InlineStyle.Role>;
  text: string;
}

interface LinkRun {
  style: InlineStyle.Link;
  text: string;
  href: string;
}

interface RoleRun {
  style: InlineStyle.Role;
  text: string;
  role: RoleWord;
}

export type InlineRun = TextRun | LinkRun | RoleRun;

/** A marked run: `code`, **bold**, *italic*, a link, `[its words](its address)`, or a role, `{its words}` */
const MARKED_RUN =
  /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|\{[^}]+\})/;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

/** About's role word that reads `text` */
const roleNamed = (text: string) => {
  const role = ROLE_WORDS.find(
    parts => parts.map(({text: part}) => part).join(' ') === text,
  );
  if (!role) throw new Error(`About has no role word "${text}"`);
  return role;
};

/**
 * An article's text split into the runs it sets: plain words, words in bold,
 * in italic or as code, links, and roles. The marks themselves don't show.
 */
export const inlineRuns = (text: string): InlineRun[] =>
  text
    .split(MARKED_RUN)
    .filter(part => part.length > 0)
    .map((part): InlineRun => {
      const link = LINK.exec(part);
      if (link) return {style: InlineStyle.Link, text: link[1], href: link[2]};
      if (!MARKED_RUN.test(part)) return {style: InlineStyle.Plain, text: part};
      if (part.startsWith('`'))
        return {style: InlineStyle.Code, text: part.slice(1, -1)};
      if (part.startsWith('{')) {
        const role = part.slice(1, -1);
        return {style: InlineStyle.Role, text: role, role: roleNamed(role)};
      }
      return part.startsWith('**')
        ? {style: InlineStyle.Bold, text: part.slice(2, -2)}
        : {style: InlineStyle.Italic, text: part.slice(1, -1)};
    });
