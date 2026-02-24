import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Clip, Media, TimelineState, Track } from '../types';

interface TimelineStore extends TimelineState {

    addMediaToTimeline: (media: Media, dropPositionMs: number, targetTrackId?: string) => void;
    splitClip: (clipId: string, splitPositionMs: number) => void;
    selectClip: (clipId: string | null) => void;
    setCutMode: (isCutMode: boolean) => void;
    addMediaToBucket: (media: Media) => void;
    updateClipPosition: (clipId: string, newStartAt: number, newTrackId?: string) => void;
}

const initialTracks: Record<string, Track> = {
    'track-video-1': { id: 'track-video-1', type: 'video', name: 'Video 1' },
    'track-audio-1': { id: 'track-audio-1', type: 'audio', name: 'Audio 1' },
};

export const useTimelineStore = create<TimelineStore>((set) => ({
    tracks: initialTracks,
    clips: {},
    media: {},
    selectedClipIds: [],
    currentTime: 0,
    scale: 0.1,
    isCutMode: false,

    addMediaToBucket: (media) => set((state) => ({
        media: { ...state.media, [media.id]: media }
    })),

    addMediaToTimeline: (media, dropPositionMs, targetTrackId) => set((state) => {
        const newClips = { ...state.clips };
        const mediaObj = state.media[media.id] || media;

        const duration = mediaObj.duration > 0 ? mediaObj.duration : 5000;

        let trackVId = targetTrackId;
        let trackAId = null;

        if (!trackVId) {
            trackVId = Object.values(state.tracks).find(t => t.type === (media.type === 'audio' ? 'audio' : 'video'))?.id || 'track-video-1';
            trackAId = Object.values(state.tracks).find(t => t.type === 'audio')?.id || 'track-audio-1';
        }

        if (mediaObj.type === 'video' || mediaObj.type === 'image') {
            const clipId = uuidv4();
            const audioClipId = uuidv4();

            newClips[clipId] = {
                id: clipId,
                mediaId: mediaObj.id,
                trackId: trackVId,
                startAt: dropPositionMs,
                duration,
                sourceStart: 0,
                ...(mediaObj.type === 'video' && mediaObj.hasAudio && trackAId ? { linkedClipId: audioClipId } : {})
            };

            if (mediaObj.type === 'video' && mediaObj.hasAudio && trackAId) {
                newClips[audioClipId] = {
                    id: audioClipId,
                    mediaId: mediaObj.id,
                    trackId: trackAId,
                    startAt: dropPositionMs,
                    duration,
                    sourceStart: 0,
                    linkedClipId: clipId
                };
            }
        } else if (mediaObj.type === 'audio') {
            const clipId = uuidv4();
            const trackId = targetTrackId || Object.values(state.tracks).find(t => t.type === 'audio')?.id || 'track-audio-1';
            newClips[clipId] = {
                id: clipId,
                mediaId: mediaObj.id,
                trackId: trackId,
                startAt: dropPositionMs,
                duration,
                sourceStart: 0,
            };
        }

        return { clips: newClips, media: { ...state.media, [mediaObj.id]: mediaObj } };
    }),

    splitClip: (clipId, splitPositionMs) => set((state) => {
        const clip = state.clips[clipId];
        if (!clip) return state;

        if (splitPositionMs <= clip.startAt || splitPositionMs >= clip.startAt + clip.duration) {
            return state;
        }

        const duration1 = splitPositionMs - clip.startAt;
        const duration2 = clip.duration - duration1;

        const newClip1: Clip = {
            ...clip,
            duration: duration1,
        };

        const newClip2Id = uuidv4();
        const newClip2: Clip = {
            ...clip,
            id: newClip2Id,
            startAt: splitPositionMs,
            sourceStart: clip.sourceStart + duration1,
            duration: duration2,
        };

        const newClips = { ...state.clips };

        // Replace original clip with first part
        newClips[clip.id] = newClip1;

        // Add second part
        newClips[newClip2Id] = newClip2;

        // If clip has a linked clip (e.g., video<->audio), also split it and maintain linking
        if (clip.linkedClipId && state.clips[clip.linkedClipId]) {
            const linked = state.clips[clip.linkedClipId];

            // Ensure the split position intersects the linked clip as well
            if (splitPositionMs > linked.startAt && splitPositionMs < linked.startAt + linked.duration) {
                const linkedDuration1 = splitPositionMs - linked.startAt;
                const linkedDuration2 = linked.duration - linkedDuration1;

                // First part keeps original linked id
                const newLinked1: Clip = {
                    ...linked,
                    duration: linkedDuration1,
                };

                const newLinked2Id = uuidv4();
                const newLinked2: Clip = {
                    ...linked,
                    id: newLinked2Id,
                    startAt: splitPositionMs,
                    sourceStart: linked.sourceStart + linkedDuration1,
                    duration: linkedDuration2,
                };

                // Replace linked original with its first part
                newClips[linked.id] = newLinked1;

                // Add linked second part
                newClips[newLinked2Id] = newLinked2;

                // Re-establish cross-links between first parts and second parts
                newClips[clip.id] = { ...newClip1, linkedClipId: linked.id };
                newClips[newClip2Id] = { ...newClip2, linkedClipId: newLinked2Id };
                newClips[linked.id] = { ...newLinked1, linkedClipId: clip.id };
                newClips[newLinked2Id] = { ...newLinked2, linkedClipId: newClip2Id };
            }
        }

        return { clips: newClips };
    }),

    selectClip: (clipId) => set(() => ({
        selectedClipIds: clipId ? [clipId] : []
    })),

    setCutMode: (isCutMode) => set(() => ({ isCutMode })),

    updateClipPosition: (clipId, newStartAt, newTrackId) => set((state) => {
        const clip = state.clips[clipId];
        if (!clip) return state;

        const timeDelta = newStartAt - clip.startAt;
        const newClips = { ...state.clips };

        // Update the main clip
        newClips[clipId] = {
            ...clip,
            startAt: newStartAt,
            trackId: newTrackId || clip.trackId
        };

        // Update the linked clip by the same time offset if it exists
        if (clip.linkedClipId && state.clips[clip.linkedClipId]) {
            const linkedClip = state.clips[clip.linkedClipId];
            newClips[linkedClip.id] = {
                ...linkedClip,
                startAt: linkedClip.startAt + timeDelta
            };
        }

        return { clips: newClips };
    })
}));
