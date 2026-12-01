// Render the full 1080p MP4 composition -> out/video.mp4
import { execSync } from 'node:child_process';

execSync('npx remotion render src/index.ts Main out/video.mp4', { stdio: 'inherit' });
