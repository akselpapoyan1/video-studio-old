import express from 'express';
import cors from 'cors';
import multer from 'multer';
import ffmpeg from 'fluent-ffmpeg';
import ffprobeStatic from 'ffprobe-static';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

ffmpeg.setFfprobePath(ffprobeStatic.path);

const app = express();
const port = 3001;

// Ensure media directory exists
const mediaDir = path.join(__dirname, '../media');
if (!fs.existsSync(mediaDir)) {
    fs.mkdirSync(mediaDir, { recursive: true });
}

app.use(cors());
app.use('/media', express.static(mediaDir));

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, mediaDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
    fileFilter: (req, file, cb) => {
        const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm', 'audio/mpeg', 'audio/wav', 'audio/aac', 'audio/x-aac'];
        if (validTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Unsupported file type: ${file.mimetype}`));
        }
    }
});

app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const { filename, path: filePath, mimetype, originalname } = req.file;

    const type = mimetype.startsWith('image/') ? 'image' : mimetype.startsWith('video/') ? 'video' : 'audio';

    const mediaObj = {
        id: uuidv4(),
        url: `http://localhost:${port}/media/${filename}`,
        type,
        duration: 0,
        hasAudio: false,
        name: originalname
    };

    if (type === 'image') {
        // Images have no duration, default to typical 5s display duration in timeline, or 0
        mediaObj.duration = 5000;
        return res.json(mediaObj);
    }

    ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
            console.error("FFProbe error:", err);
            // Fallback for systems without ffmpeg installed
            mediaObj.duration = 5000;
            if (type === 'video') {
                mediaObj.hasAudio = true;
            } else if (type === 'audio') {
                mediaObj.hasAudio = true;
            }
            return res.json(mediaObj);
        }

        // Extract duration in seconds and convert to ms
        mediaObj.duration = (metadata.format.duration || 0) * 1000;

        // Check for audio stream in video
        if (type === 'video') {
            const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
            mediaObj.hasAudio = !!audioStream;
        } else if (type === 'audio') {
            mediaObj.hasAudio = true;
        }

        res.json(mediaObj);
    });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: err.message });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
