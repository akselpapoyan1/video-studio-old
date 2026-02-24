import React from 'react';
import { useTimelineStore } from '../store/timelineStore';
import type { Clip as ClipType } from '../types';

interface ClipProps {
    clip: ClipType;
}

export const Clip: React.FC<ClipProps> = ({ clip }) => {
    const { scale, selectedClipIds, selectClip, isCutMode, splitClip, media } = useTimelineStore();

    const isSelected = selectedClipIds.includes(clip.id);

    const leftMs = clip.startAt;
    const widthMs = clip.duration;

    // Render on timeline
    const leftPx = leftMs * scale;
    const widthPx = widthMs * scale;

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();

        if (isCutMode) {
            // Calculate split position based on click X
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;

            const splitPositionMs = clip.startAt + (clickX / scale);

            // Perform split
            splitClip(clip.id, splitPositionMs);
        } else {
            selectClip(clip.id);
        }
    };

    const isVideo = clip.trackId.includes('video');
    const mediaItem = media[clip.mediaId];

    let backgroundContent = null;

    if (isVideo && mediaItem) {
        if (mediaItem.type === 'image') {
            backgroundContent = <img src={mediaItem.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} draggable={false} />;
        } else if (mediaItem.type === 'video') {
            // Render video 'caders'
            const frameWidth = 80; // approximate width of one frame
            const numFrames = Math.max(1, Math.ceil(widthPx / frameWidth));

            backgroundContent = (
                <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
                    {Array.from({ length: numFrames }).map((_, i) => {
                        const clipTimeMs = (i * frameWidth) / scale;
                        const absoluteMediaTimeMs = clip.sourceStart + clipTimeMs;
                        const absoluteMediaTimeS = absoluteMediaTimeMs / 1000;

                        return (
                            <video
                                key={i}
                                src={`${mediaItem.url}#t=${absoluteMediaTimeS}`}
                                style={{ width: `${frameWidth}px`, height: '100%', objectFit: 'cover', flexShrink: 0 }}
                                preload="metadata"
                            />
                        );
                    })}
                </div>
            );
        }
    }

    const vidStyle = {
        background: '#152b36',
        border: '1px solid #2f566b',
        padding: 0
    };

    return (
        <div
            className={`clip ${isSelected ? 'selected' : ''} ${isVideo ? 'clip-video' : 'clip-audio'} ${isCutMode ? 'cursor-scissors' : ''}`}
            style={{
                left: `${leftPx}px`,
                width: `${widthPx}px`,
                ...(isVideo ? vidStyle : {})
            }}
            onClick={handleClick}
        >
            <div className="clip-content text-xs p-1 text-white" style={{ position: 'absolute', top: 0, left: 0, zIndex: 10, background: 'rgba(0,0,0,0.5)' }}>
                {isVideo ? 'Video' : 'Audio'} ({Math.round(clip.duration)}ms)
            </div>

            {isVideo && backgroundContent && (
                <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, opacity: 0.8 }}>
                    {backgroundContent}
                </div>
            )}

            {!isVideo && (
                <div className="audio-waveform" />
            )}
        </div>
    );
};
