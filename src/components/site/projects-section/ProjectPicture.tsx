import type {ComponentType} from 'react';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';
import {ProjectId} from '@/content/projectsSection';
import {DiarySketch} from './sketches/DiarySketch';
import {IdeaLibrarySketch} from './sketches/IdeaLibrarySketch';
import {LetsCookSketch} from './sketches/LetsCookSketch';
import {PortfolioSketch} from './sketches/PortfolioSketch';

const SKETCH_OF: Record<ProjectId, ComponentType> = {
  [ProjectId.Portfolio]: PortfolioSketch,
  [ProjectId.DiaryToPaint]: DiarySketch,
  [ProjectId.IdeaLibrary]: IdeaLibrarySketch,
  [ProjectId.LetsCook]: LetsCookSketch,
};

interface ProjectPictureProps {
  projectId: ProjectId;
  /** What the picture shows, for a reader who can't see it */
  label: string;
}

/** A project's picture: its drawing, as wide as the box and 4 wide to 3 tall. */
export const ProjectPicture = ({projectId, label}: ProjectPictureProps) => {
  const Sketch = SKETCH_OF[projectId];
  return (
    <div className="aspect-[4/3]">
      <SketchFrame label={label}>
        <Sketch />
      </SketchFrame>
    </div>
  );
};
