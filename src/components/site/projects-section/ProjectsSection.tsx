import {BoxText} from '@/components/ui/display-box/BoxText';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import {ViewMore} from '@/components/ui/display-box/ViewMore';
import type {Project} from '@/content/projectsSection';
import type {Section} from '@/content/sections';
import {SectionHeading} from '../sections/SectionHeading';
import {SectionShell} from '../sections/SectionShell';
import {VIEW_ALL_LABEL} from './constants';
import {ProjectPicture} from './ProjectPicture';
import {shownProjects} from './shownProjects';

interface ProjectsSectionProps {
  section: Section;
  tagline: string;
  projects: readonly Project[];
}

/**
 * The Projects section: its title, with View all at the right end of its
 * line once there are more than four projects, its tagline, and four
 * projects, each in a display box: one to a row, and two to a row on a wide
 * desktop. No project has a page of its own yet, nor is there a projects
 * page, so View more and View all show the Coming soon banner. The folder's
 * README maps its components.
 */
export const ProjectsSection = ({
  section,
  tagline,
  projects,
}: ProjectsSectionProps) => {
  const {shown, hasMore} = shownProjects(projects);

  const renderProject = ({
    id,
    name,
    title,
    description,
    pictureLabel,
  }: Project) => (
    <DisplayBox
      key={name}
      name={name}
      label={name}
      picture={<ProjectPicture projectId={id} label={pictureLabel} />}
    >
      <BoxText title={title} description={description} />
    </DisplayBox>
  );

  return (
    <SectionShell
      section={section}
      // Room for the header above the title, and for the next section below
      className="pt-24 pb-[72px] max-sheet:pb-16 max-phone:pt-[82px]"
      contentClassName="flex flex-col gap-7"
    >
      <SectionHeading
        section={section}
        tagline={tagline}
        titleEnd={hasMore && <ViewMore label={VIEW_ALL_LABEL} />}
      />
      {/* One to a row, two to a row on a wide desktop; the two in a row are the same height */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 wide:grid-cols-2">
        {shown.map(renderProject)}
      </div>
    </SectionShell>
  );
};
