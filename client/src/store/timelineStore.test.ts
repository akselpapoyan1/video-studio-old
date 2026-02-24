import { describe, it, expect, beforeEach } from 'vitest';
import { useTimelineStore } from './timelineStore';
import type { Media } from '../types';

describe('timelineStore', () => {
    beforeEach(() => {
        useTimelineStore.setState({
            clips: {},
            media: {},
            selectedClipIds: [],
            currentTime: 0,
            isCutMode: false
        });
    });

    const sampleVideoMedia: Media = {
        id: 'media-1',
        url: 'test.mp4',
        type: 'video',
        duration: 10000,
        hasAudio: true,
        name: 'test.mp4'
    };

    it('adds video with audio as two separate clips', () => {
        const store = useTimelineStore.getState();
        store.addMediaToTimeline(sampleVideoMedia, 1000);

        const newState = useTimelineStore.getState();
        const clipValues = Object.values(newState.clips);

        expect(clipValues.length).toBe(2);

        const videoClip = clipValues.find(c => c.trackId === 'track-video-1');
        const audioClip = clipValues.find(c => c.trackId === 'track-audio-1');

        expect(videoClip).toBeDefined();
        expect(audioClip).toBeDefined();

        expect(videoClip?.startAt).toBe(1000);
        expect(audioClip?.startAt).toBe(1000);
        expect(videoClip?.duration).toBe(10000);

        expect(videoClip?.linkedClipId).toBe(audioClip?.id);
        expect(audioClip?.linkedClipId).toBe(videoClip?.id);
    });

    it('moves linked audio clip when video clip is moved', () => {
        useTimelineStore.setState({ clips: {}, media: {} });
        const store = useTimelineStore.getState();
        store.addMediaToTimeline(sampleVideoMedia, 1000, 'track-video-1');

        let clipValues = Object.values(useTimelineStore.getState().clips);
        const videoClip = clipValues.find(c => c.trackId === 'track-video-1');
        const audioClip = clipValues.find(c => c.trackId === 'track-audio-1');

        expect(videoClip).toBeDefined();
        expect(audioClip).toBeDefined();

        if (videoClip && audioClip) {
            // Move video clip to 5000ms (+4000ms offset)
            useTimelineStore.getState().updateClipPosition(videoClip.id, 5000);

            clipValues = Object.values(useTimelineStore.getState().clips);
            const updatedVideo = clipValues.find(c => c.id === videoClip.id)!;
            const updatedAudio = clipValues.find(c => c.id === audioClip.id)!;

            expect(updatedVideo.startAt).toBe(5000);
            expect(updatedAudio.startAt).toBe(5000);
        }
    });

    it('splits a clip correctly', () => {
        const store = useTimelineStore.getState();
        useTimelineStore.setState({
            clips: {
                'clip-1': {
                    id: 'clip-1',
                    trackId: 'track-video-1',
                    mediaId: 'media-1',
                    startAt: 2000,
                    duration: 10000,
                    sourceStart: 0
                }
            }
        });

        // Split at 5000ms (3000ms into the clip)
        useTimelineStore.getState().splitClip('clip-1', 5000);

        const newState = useTimelineStore.getState();
        const clips = Object.values(newState.clips);

        expect(clips.length).toBe(2);

        const clip1 = clips.find(c => c.id === 'clip-1');
        const clip2 = clips.find(c => c.id !== 'clip-1');

        expect(clip1).toBeDefined();
        expect(clip2).toBeDefined();

        expect(clip1?.startAt).toBe(2000);
        expect(clip1?.duration).toBe(3000);
        expect(clip1?.sourceStart).toBe(0);

        expect(clip2?.startAt).toBe(5000);
        expect(clip2?.duration).toBe(7000);
        expect(clip2?.sourceStart).toBe(3000);
    });

    it('does not split outside clip bounds', () => {
        useTimelineStore.setState({
            clips: {
                'clip-1': {
                    id: 'clip-1',
                    trackId: 'track-video-1',
                    mediaId: 'media-1',
                    startAt: 2000,
                    duration: 10000,
                    sourceStart: 0
                }
            }
        });

        useTimelineStore.getState().splitClip('clip-1', 1000);

        let clips = Object.values(useTimelineStore.getState().clips);
        expect(clips.length).toBe(1);

        useTimelineStore.getState().splitClip('clip-1', 15000);
        clips = Object.values(useTimelineStore.getState().clips);
        expect(clips.length).toBe(1);
    });
});
