import {classNames} from '@/components/ui/classNames';
import {SHARD_CLASSES} from './constants';

interface CrackedTextProps {
  text: string;
  /** The lettering and colour of the text; one shard is drawn a shade lighter */
  className?: string;
}

/**
 * Text cracked into a few shards that sit a hair out of place, still reading
 * as the whole text. A hidden copy keeps its width; each shard is the whole
 * text, clipped to its piece. Screen readers read the text once.
 */
export const CrackedText = ({text, className = ''}: CrackedTextProps) => (
  <span className={classNames(className, 'relative inline-block')}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" className="invisible">
      {text}
    </span>
    {SHARD_CLASSES.map(shardClassName => (
      <span
        key={shardClassName}
        aria-hidden="true"
        className={classNames('absolute inset-0', shardClassName)}
      >
        {text}
      </span>
    ))}
  </span>
);
