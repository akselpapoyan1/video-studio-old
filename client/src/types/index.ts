export interface Track {
    id: string;
    type: 'video' | 'audio';
    name: string;
}

export interface Clip {
    id: string;
    trackId: string;
    mediaId: string;
    startAt: number;
    duration: number;
    sourceStart: number;
    linkedClipId?: string;
}

export interface Media {
    id: string;
    url: string;
    type: 'video' | 'audio' | 'image';
    duration: number;
    hasAudio: boolean;
    name: string;
}

export interface TimelineState {
    tracks: Record<string, Track>;
    clips: Record<string, Clip>;
    media: Record<string, Media>;

    // UI State
    selectedClipIds: string[];
    currentTime: number;
    scale: number;
    isCutMode: boolean;
}
