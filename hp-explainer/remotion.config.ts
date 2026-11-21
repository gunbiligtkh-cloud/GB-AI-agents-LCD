import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(18);
// Use the pre-installed headless Chromium if present (cloud sandbox); locally Remotion downloads its own.
if (require('fs').existsSync('/opt/pw-browsers/chromium_headless_shell')) {
  Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell');
}
