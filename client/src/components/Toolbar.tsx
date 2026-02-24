import {
    Settings, Volume2, Undo2, Redo2, Layers, Scissors,
    Link2Off, ArrowRightToLine, Upload, ZoomOut, ZoomIn,
    MoreVertical, SkipBack, Play, SkipForward
} from 'lucide-react';
import { useTimelineStore } from '../store/timelineStore';
import { useRef } from 'react';
// No Media Import
import { uploadMediaFiles } from '../utils/upload';

export const Toolbar = () => {
    const { isCutMode, setCutMode, addMediaToTimeline } = useTimelineStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        await uploadMediaFiles(files, addMediaToTimeline, () => {
            // Return an increasing offset initialized at 0, using a closure
            let offset = 0;
            return offset; // This gets set once then tracked by uploadMediaFiles internally 
        });

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="toolbar">
            {/* Left Options */}
            <div className="toolbar-group">
                <button className="icon-btn" title="Settings"><Settings size={16} /></button>
                <button className="icon-btn" title="Volume"><Volume2 size={16} /></button>
                <div className="volume-dots">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => (
                        <div key={v} className={`vol-dot ${v <= 4 ? 'active' : ''}`} />
                    ))}
                </div>
                <span className="text-display" style={{ fontSize: '12px', color: '#6f8087', marginLeft: '4px' }}>200</span>
                <span className="text-btn" style={{ marginLeft: '12px' }}>Reset</span>
                <span className="text-btn">1x</span>
            </div>

            {/* Middle Options */}
            <div className="toolbar-group">
                <button className="icon-btn" title="Undo"><Undo2 size={16} /></button>
                <button className="icon-btn" title="Redo"><Redo2 size={16} /></button>
                <button className="icon-btn" title="Layers"><Layers size={16} /></button>
            </div>

            {/* Editing Tools */}
            <div className="toolbar-group">
                <button
                    className={`icon-btn ${isCutMode ? 'active' : ''}`}
                    onClick={() => setCutMode(!isCutMode)}
                    title="Split"
                >
                    <Scissors size={16} />
                </button>
                <button className="icon-btn" title="Unlink"><Link2Off size={16} /></button>
            </div>

            {/* Highlighted Upload Group */}
            <div className="toolbar-group red-box-highlight">
                <button className="icon-btn" title="Insert Media"><ArrowRightToLine size={16} /></button>
                <div className="tooltip-container">
                    <button
                        className="icon-btn active"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload size={16} />
                    </button>
                    <div className="tooltip">Upload files to timeline</div>
                </div>
            </div>

            {/* Hidden Input */}
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="video/mp4,video/quicktime,video/webm,audio/mpeg,audio/wav,audio/aac,image/jpeg,image/png,image/webp"
                onChange={handleUpload}
                multiple
            />

            {/* Zoom Controls */}
            <div className="toolbar-group">
                <button className="icon-btn" title="Zoom Out"><ZoomOut size={16} /></button>
                <div className="zoom-line">
                    <div className="zoom-handle"></div>
                </div>
                <button className="icon-btn" title="Zoom In"><ZoomIn size={16} /></button>
                <button className="icon-btn" title="More Options"><MoreVertical size={16} /></button>
            </div>

            <div className="spacer"></div>

            {/* Playback Controls */}
            <div className="toolbar-group playback-group">
                <button className="icon-btn"><SkipBack size={16} fill="currentColor" /></button>
                <button className="icon-btn" style={{ color: '#fff' }}><Play size={20} fill="currentColor" /></button>
                <button className="icon-btn"><SkipForward size={16} fill="currentColor" /></button>
                <div className="time-display">
                    <span>00:12</span> <span className="muted">/ 00:32</span>
                </div>
            </div>
        </div>
    );
};
