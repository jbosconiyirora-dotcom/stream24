const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const STREAM_URL = process.env.RTMP_URL || 'rtmp://youtube.com';
const STREAM_KEY = process.env.STREAM_KEY;
const PLAYLIST_FILE = process.env.PLAYLIST_FILE || path.join(__dirname, 'playlist.txt');

if (!STREAM_KEY) {
  console.error('Error: STREAM_KEY environment variable is required.');
  process.exit(1);
}

function startStream() {
  console.log('Starting 24/7 FFmpeg broadcast stream...');

  const ffmpegArgs = [
    '-re',
    '-f', 'concat',
    '-safe', '0',
    '-stream_loop', '-1',
    '-i', PLAYLIST_FILE,
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-maxrate', '3000k',
    '-bufsize', '6000k',
    '-pix_fmt', 'yuv420p',
    '-g', '50',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-ar', '44100',
    '-f', 'flv',
    `${STREAM_URL}/${STREAM_KEY}`
  ];

  const ffmpeg = spawn('ffmpeg', ffmpegArgs);

  ffmpeg.stderr.on('data', (data) => {
    console.log(`FFmpeg: ${data}`);
  });

  ffmpeg.on('close', (code) => {
    console.warn(`FFmpeg exited with code ${code}. Restarting in 5 seconds...`);
    setTimeout(startStream, 5000);
  });
}

startStream();
