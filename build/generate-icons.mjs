import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-wasm';
import pngToIco from 'png-to-ico';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const buildDir = __dirname;
const publicDir = path.resolve(__dirname, '../public');
const svgPath = path.join(buildDir, 'icon.svg');

async function generateIcons() {
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  const wasmPath = path.resolve(__dirname, '../node_modules/@resvg/resvg-wasm/index_bg.wasm');
  const wasmBuffer = fs.readFileSync(wasmPath);

  const { initWasm } = await import('@resvg/resvg-wasm');
  await initWasm(wasmBuffer);

  const sizes = [16, 24, 32, 48, 64, 128, 256, 512];
  const icoPngPaths = [];

  for (const size of sizes) {
    const resvg = new Resvg(svgContent, {
      fitTo: { mode: 'width', value: size },
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();
    const outPngPath = path.join(buildDir, `icon-${size}.png`);
    fs.writeFileSync(outPngPath, pngBuffer);
    if (size <= 256) {
      icoPngPaths.push(outPngPath);
    }
    if (size === 512) {
      fs.writeFileSync(path.join(buildDir, 'icon.png'), pngBuffer);
    }
  }

  const icoBuffer = await pngToIco(icoPngPaths);
  fs.writeFileSync(path.join(buildDir, 'icon.ico'), icoBuffer);

  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  fs.copyFileSync(path.join(buildDir, 'icon.ico'), path.join(publicDir, 'favicon.ico'));
  fs.copyFileSync(path.join(buildDir, 'icon.svg'), path.join(publicDir, 'icon.svg'));

  console.log('Generated build/icon.ico (16..256px), build/icon.png (512px), and public/favicon.ico');
}

generateIcons().catch((err) => {
  console.error('Icon generation failed:', err);
  process.exit(1);
});
