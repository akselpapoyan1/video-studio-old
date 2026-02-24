import React, { useRef, useState } from 'react';
import { Clip as ClipComponent } from './Clip';
import { useTimelineStore } from '../store/timelineStore';
import type { Track as TrackType } from '../types';

interface TrackProps {
    track: TrackType;
}

export const Track: React.FC<TrackProps> = ({ track }) => {
    const { clips, scale, addMediaToTimeline } = useTimelineStore();
    const [isDragOver, setIsDragOver] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);

    const trackClips = Object.values(clips).filter(c => c.trackId === track.id);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const files = Array.from(e.dataTransfer.files);

            const rect = trackRef.current?.getBoundingClientRect();
            if (!rect) return;

            const dropX = e.clientX - rect.left;
            const scrollContainer = trackRef.current?.parentElement;
            const scrollLeft = scrollContainer ? scrollContainer.scrollLeft : 0;

            // Convert drop pixel position to timeline ms
            let dropMs = (dropX + scrollLeft) / scale;

            for (const file of files) {
                const formData = new FormData();
                formData.append('file', file);

                try {
                    const response = await fetch('http://localhost:3001/api/upload', {
                        method: 'POST',
                        body: formData,
                    });

                    if (!response.ok) {
                        const error = await response.json();
                        alert(`Upload Failed for ${file.name}: ${error.error}`);
                        continue;
                    }

                    const media = await response.json();

                    addMediaToTimeline(media, dropMs, track.id);

                    // advance drop position for the next dropped file
                    dropMs += (media.duration > 0 ? media.duration : 5000);

                } catch (error: any) {
                    alert(`Drop Upload Failed for ${file.name}: ${error.message}`);
                }
            }
        }
    };

    return (
        <div className="track-container">
            <div className="track-header">
                {track.name}
            </div>
            <div
                ref={trackRef}
                className={`track ${isDragOver ? 'drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {trackClips.map(clip => (
                    <ClipComponent key={clip.id} clip={clip} />
                ))}
            </div>
        </div>
    );
};
