'use client';

import Image from 'next/image';
import {useState} from 'react';
import {
  VideoButton,
  VideoButtonKind,
} from '@/components/ui/video-button/VideoButton';
import type {VideoBlock} from '@/content/article';
import {PICTURE_SIZES, youtubeCovers, youtubePlayer} from './constants';

type ArticleVideoProps = Pick<VideoBlock, 'youtubeId' | 'label'>;

/**
 * A YouTube video in an article: its cover with a Play button, then, once
 * pressed, YouTube's player in the same place. The cover comes through the
 * site's own image address, so the reader's browser asks YouTube for nothing
 * until then.
 */
export const ArticleVideo = ({youtubeId, label}: ArticleVideoProps) => {
  const [playing, setPlaying] = useState(false);
  const covers = youtubeCovers(youtubeId);
  const [coverIndex, setCoverIndex] = useState(0);

  return (
    <div className="relative aspect-video">
      {playing ? (
        <iframe
          src={youtubePlayer(youtubeId)}
          title={label}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          // The player refuses to start without knowing which site it is on
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <>
          {/* With no cover to be had, the frame stays plain, its button on it */}
          {coverIndex < covers.length && (
            <Image
              src={covers[coverIndex]}
              alt={label}
              fill
              sizes={PICTURE_SIZES}
              onError={() => setCoverIndex(coverIndex + 1)}
              className="object-cover"
            />
          )}
          <VideoButton
            kind={VideoButtonKind.Play}
            onPress={() => setPlaying(true)}
          />
        </>
      )}
    </div>
  );
};
