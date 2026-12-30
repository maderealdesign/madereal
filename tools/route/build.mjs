import {writeFileSync} from 'node:fs';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const config={outdir:'../../public/assets/home',bundle:true,minify:true,format:'esm',target:['safari16','chrome101'],logLevel:'info'};
const {outputFiles}=await build({...config,write:false,entryPoints:{'near/street':'main.js','gallery/scenes':'scenes.js'},splitting:true,chunkNames:'near/shared-[hash]'});
// Normalise the embedded shader indentation in the generated Three.js bundle.
for(const file of outputFiles)writeFileSync(file.path,file.text.replace(/[ \t]+$/gm,'').replace(/^ +\t/gm,'\t'));
await build({...config,entryPoints:{'gallery/gallery':'gallery.js'},external:['./scenes.js?v=drive2']});
