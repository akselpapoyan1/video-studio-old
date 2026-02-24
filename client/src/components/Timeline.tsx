import React, { useRef } from 'react';
import { useTimelineStore } from '../store/timelineStore';
import { Track } from './Track';
import { Toolbar } from './Toolbar';
import { uploadMediaFiles } from '../utils/upload';
import '../index.css';

export const Timeline = () => {
  const { tracks, currentTime, scale, addMediaToTimeline } = useTimelineStore();
  const timelineRef = useRef<HTMLDivElement>(null);

  const playheadLeft = currentTime * scale;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    if (!timelineRef.current) return;

    // Calculate drop position in ms
    const rect = timelineRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left + timelineRef.current.scrollLeft;
    // offsetX = ms * scale  ==> ms = offsetX / scale
    const dropPositionMs = Math.max(0, offsetX / scale);

    const files = Array.from(e.dataTransfer.files);
    if (!files.length) return;

    await uploadMediaFiles(files, addMediaToTimeline, () => dropPositionMs);
  };

  return (
    <div className="timeline-app">
      <header className="app-header">
        <h1>VIDEFY Timeline Editor</h1>
        <Toolbar />
      </header>

      <div
        className="timeline-container"
        ref={timelineRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="time-ruler">
          {Array.from({ length: 60 }).map((_, i) => {
            const isText = i % 5 === 0;
            return (
              <div key={i} className="ruler-mark" style={{ left: `${i * 1000 * scale}px` }}>
                {isText ? `${i} s` : <div className="ruler-dot" />}
              </div>
            );
          })}
          <div className="playhead" style={{ transform: `translateX(${playheadLeft}px)` }}>
            <div className="playhead-line" />
            <div className="playhead-head" />
          </div>
        </div>

        <div className="tracks-list">
          {Object.values(tracks).map(track => (
            <Track key={track.id} track={track} />
          ))}
        </div>
      </div>
    </div>
  );
};
