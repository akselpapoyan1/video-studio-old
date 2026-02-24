import type { Media } from '../types';

export const uploadMediaFiles = async (
    files: File[],
    addMediaToTimeline: (media: Media, dropPositionMs: number) => void,
    getStartPositionMs: () => number
) => {
    let currentOffset = getStartPositionMs();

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

            const media: Media = await response.json();
            addMediaToTimeline(media, currentOffset);

            currentOffset += (media.duration > 0 ? media.duration : 5000);
        } catch (error: any) {
            alert(`Upload Failed for ${file.name}: ${error.message}`);
        }
    }
};
