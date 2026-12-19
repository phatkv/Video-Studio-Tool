// Build a 16:9 family cartoon with the "Xưởng Video Shorts" studio, voiced with Baby Says' own voices.
//
//   python3 scripts/cartoon/synth-cartoon-voices.py scripts/cartoon/mia-busy-day.cartoon.txt   (voices first)
//   python3 scripts/cartoon/make-cartoon-youtube-assets.py end-card mia-busy-day               (end card image)
//   node scripts/cartoon/build-cartoon-video.mjs scripts/cartoon/mia-busy-day.cartoon.txt [--frames]
//
// The studio's character-cartoon builder (stickGo) turns the script into scenes, one per spoken line; each scene
// then gets its pre-read line (loadAudio) with Edge's word timings so the subtitle lights up word by word, and is
// stretched to fit it (fitVoice). A Baby Says end card closes the video, under the studio's own "Kids" music.
// Writes build/cartoon/<name>/<name>.mp4 (the studio's export, H.264 + AAC) and chapters.json (YouTube chapters).
// --frames saves one frame per spoken line instead, to check the layout before the long export.
// --no-subs leaves the subtitle out of the picture and writes <name>-no-subs.mp4: the app shows (and toggles) its own
// subtitle under the YouTube player. Every build also writes the subtitle on its own, timed to the video:
// subs.json (each line, its speaker and every word's time, for the app), <name>.en.vtt and <name>.en.srt (for YouTube).
// --project writes the studio's full package (<name>.zip, pictures as JPEG and the music as AAC to keep it small) instead:
// put it in the studio's mau/ folder and open it with ?mau=<name>.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, basename, join } from 'node:path';
import { openStudio } from './studio-cdp-driver.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const scriptPath = resolve(process.argv[2] || '');
const framesOnly = process.argv.includes('--frames');
const projectOnly = process.argv.includes('--project');
const noSubs = process.argv.includes('--no-subs');
const TMP = projectOnly ? mkdtempSync(join(tmpdir(), 'cartoon-')) : '';
const FF = '/opt/homebrew/bin/ffmpeg';
// A picture to load: the PNG as is, or a JPEG copy for the project package (the fg layers keep PNG for their see-through parts).
const picture = (fp, f) => {
  if (!projectOnly) return { b64: readFileSync(fp).toString('base64'), name: `${f}.png`, type: 'image/png' };
  const jp = join(TMP, `${f}.jpg`); execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', fp, '--out', jp], { stdio: 'ignore' });
  return { b64: readFileSync(jp).toString('base64'), name: `${f}.jpg`, type: 'image/jpeg' };
};
const name = basename(scriptPath).split('.')[0];
const OUT = join(ROOT, 'build/cartoon', name);
const VOICES = join(OUT, 'voices');

// "# Cảnh 1 — Good morning! (…) | …" headings are notes for people: chapters come from them, the studio never sees them.
// "@bg bg-park-pond" picks a painted background from that point on: scripts/cartoon/art/<name>/bg/<file>.png for a picture only this
// episode uses, else scripts/cartoon/art/shared/bg/<file>.png (Mia's home, the park… reused by every episode). Same for fg/.
// "@age Mia baby" (newborn = a baby wrapped in a swaddle, baby, toddler, kid, teen, adult) sets how old a character is drawn in this episode: the series follows Mia growing up.
const src = readFileSync(scriptPath, 'utf8').split('\n');
const studioText = src.filter(l => !/^\s*[#@]/.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const ARTDIR = join(import.meta.dirname, 'art');
const artFile = (kind, f) => [join(ARTDIR, name, kind, `${f}.png`), join(ARTDIR, 'shared', kind, `${f}.png`)].find(existsSync);
const ages = {};
const chapters = []; let section = -1; const sectionOfLine = []; const bgOfLine = []; const aimOfLine = []; const lookOfLine = []; const poseOfLine = []; let bg = ''; let aim = null; let look = null; let poses = {};
for (const l of src) {
  const h = l.match(/^#\s*[^—]*—\s*([^(|]+)/);
  if (h) { section++; chapters.push(h[1].trim()); poses = {}; continue; }
  const ag = l.match(/^\s*@age\s+(\S+)\s+(newborn|baby|toddler|kid|teen|adult)\b/);
  if (ag) { ages[ag[1]] = ag[2]; continue; }
  const b = l.match(/^\s*@bg\s+(\S+)/);
  if (b) { bg = b[1]; continue; }
  // "@aim .58,.16": the next line's speaker points at that spot of the picture (0..1 of width, height), e.g. the sun
  // an optional third number is the radius (share of the width) of the dashed ring drawn round that spot (with a "ting
  // ting"); without it the speaker only points there
  const m = l.match(/^\s*@aim\s+([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?/);
  if (m) { aim = { x: +m[1], y: +m[2], ...(m[3] ? { r: +m[3] } : {}) }; continue; }
  // "@look .58,.5" (optional ",1.8" zoom, then ",.04" ring radius): the camera frames that spot for the next line, what the
  // line talks about (the duck in the tub), instead of the speaker; a dashed ring pops on round it with a "ting ting".
  const lk = l.match(/^\s*@look\s+([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?(?:\s*,\s*([\d.]+))?/);
  if (lk) { look = { x: +lk[1], y: +lk[2], ...(lk[3] ? { z: +lk[3] } : {}), ...(lk[4] ? { r: +lk[4] } : {}) }; continue; }
  // rot=<degrees> sets how flat a lying figure lies (90 flat, less to follow a bed seen at a slant).
  // "@pose Mia lie at=.7 dy=-.24 sc=.8 face=1": Mia keeps that act (and place, size, facing) on every line until "@pose Mia -" or the
  // next section, also while others talk; e.g. lying in bed through the bedtime story. Act "." moves someone, keeping their acts.
  const ps = l.match(/^\s*@pose\s+(\S+)\s+(\S+)(.*)$/);
  if (ps) {
    poses = { ...poses };
    if (ps[2] === '-') delete poses[ps[1]];
    else poses[ps[1]] = { act: ps[2], ...Object.fromEntries([...ps[3].matchAll(/(\w+)=(-?[\d.]+)/g)].map(q => [q[1], +q[2]])) };
    continue;
  }
  if (/^[A-Z][\w ]{0,23}?\s*:/.test(l.trim()) && !/^(Characters?|Title|Setting)\s*:/i.test(l.trim())) { sectionOfLine.push(section); bgOfLine.push(bg); aimOfLine.push(aim); aim = null; lookOfLine.push(look); look = null; poseOfLine.push(poses); }
}
const manifest = JSON.parse(readFileSync(join(VOICES, 'manifest.json'), 'utf8'));
if (manifest.length !== sectionOfLine.length) throw new Error(`voices are stale: ${manifest.length} read, ${sectionOfLine.length} in the script (run synth-cartoon-voices.py)`);

// One fixed look per character, so every build of the video shows the same family.
const LOOKS = {
  Mia: { hair: 'pigtails', acc: 'bow', color: '#ff8fab', pants: '#5b7fd6', skin: '#f6cfae', hairCol: '#5d4037' },
  Mom: { hair: 'long', acc: 'flower', color: '#c3a6ff', pants: '#7a6bd1', skin: '#f6cfae', hairCol: '#6d4c41' },
  Dad: { hair: 'short', acc: 'glasses', color: '#7ec8ff', pants: '#4a5a8a', skin: '#efc19c', hairCol: '#3e2723' },
  // Mia series (youtobe videos/cartoon-mia-series/mia-series-bible.md): the rest of the family and friends
  Grandma: { adult: 1, age: 'elder', hair: 'bun', acc: 'glasses', color: '#f4a261', pants: '#8d6e63', skin: '#f6cfae', hairCol: '#d9d9d9' },
  Emma: { hair: 'bob', acc: 'none', color: '#ffd166', pants: '#4fb3a5', skin: '#eebf98', hairCol: '#e0a96d' },
  Teacher: { adult: 1, hair: 'long', acc: 'none', color: '#8bd3a8', pants: '#5c8d89', skin: '#f6cfae', hairCol: '#4e342e' },
};

// The subtitle on its own, on the video's clock: a word is said at scene start + the voice's lead-in + its time in the clip.
// A line stays up until the next one starts, at most 1.2 s after its last word.
async function subsOf(info, spoken) {
  const lead = await st.ev(`(()=>{const tl=TL();return ${JSON.stringify(spoken.map(s => s.i))}.map(i=>voiceOffset(i,tl))})()`);
  const lines = manifest.map((e, k) => {
    const at = info.starts[spoken[k].i] + lead[k], words = e.words.map(w => ({ t0: +(at + w.t0).toFixed(3), t1: +(at + w.t1).toFixed(3), w: w.w }));
    return { id: `${name}-${String(k + 1).padStart(3, '0')}`, speaker: e.name, ...(e.key.startsWith('sfx-') ? { sound: true } : {}), t0: words[0].t0, t1: words.at(-1).t1, en: e.text, words };
  });
  lines.forEach((l, k) => { const next = lines[k + 1]; l.t1 = +Math.min(l.t1 + 1.2, next ? next.t0 - .05 : info.dur).toFixed(3); });
  return lines;
}
function writeSubs(info, spoken) { return subsOf(info, spoken).then(lines => {
  writeFileSync(join(OUT, 'subs.json'), JSON.stringify({ video: name, lang: 'en', duration: +info.dur.toFixed(3), lines }, null, 1));
  const stamp = (t, sep) => { const ms = Math.round(t * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(ms % 1000).padStart(3, '0')}`; };
  writeFileSync(join(OUT, `${name}.en.vtt`), 'WEBVTT\n\n' + lines.map(l => `${l.id}\n${stamp(l.t0, '.')} --> ${stamp(l.t1, '.')}\n${l.en}\n`).join('\n'));
  writeFileSync(join(OUT, `${name}.en.srt`), lines.map((l, k) => `${k + 1}\n${stamp(l.t0, ',')} --> ${stamp(l.t1, ',')}\n${l.en}\n`).join('\n'));
  console.log(`subtitles -> subs.json, ${name}.en.vtt, ${name}.en.srt (${lines.length} lines)`);
}); }

const st = await openStudio({ log: m => { if (m.startsWith('[build] ') || /ERROR|Lỗi/.test(m)) console.log('  ' + m); } });
try {
  const built = await st.ev(`(async()=>{const a=window.__app;
    await a.stickGo({text:${JSON.stringify(studioText)},voice:false,fresh:true,quiet:true,look:'cute',aspect:'16:9',show:'cap'/* subtitles under the picture, no speech bubbles */,
      endText:'Learn with Baby Says!'});
    const L=${JSON.stringify(LOOKS)},AG=${JSON.stringify(ages)};for(const c of a.P.chars){if(L[c.name])Object.assign(c,L[c.name]);
      /* a baby has a soft tuft of hair, the bow stays so she is still Mia */if(AG[c.name]){c.age=AG[c.name];c.wrap=c.age==='newborn';if(c.wrap)c.age='baby';if(c.age==='baby')c.hair='tuft'}}
    /* no confetti in any scene (user: "không cần bắn pháo hoa"), and the family waves goodbye on the closing card instead of jumping ("cả nhà không cần nhảy lên khi hết clip") */
    for(const s of a.P.scenes){s.bg.calm=true/* no confetti bursts anywhere */;if(s.bg.ending)s.bg.cast=s.bg.cast.map(c=>({...c,act:'wave'}))}
    return a.P.scenes.map(s=>({who:!!s.bg.who,text:a.scriptOf(s).trim()}))})()`);
  const spoken = built.map((s, i) => ({ ...s, i })).filter(s => s.who && s.text);
  const fold = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (spoken.length !== manifest.length) throw new Error(`studio made ${spoken.length} spoken scenes for ${manifest.length} lines`);
  spoken.forEach((s, k) => { if (fold(s.text) !== fold(manifest[k].text)) throw new Error(`line ${k + 1} differs: "${s.text}" vs "${manifest[k].text}"`); });
  console.log(`${built.length} scenes, ${spoken.length} spoken lines`);

  // Each pre-read line into its scene: delay as the studio's own AI voices (stickGo), Edge word timings for the subtitle.
  for (let k = 0; k < manifest.length; k++) {
    const e = manifest[k], b64 = readFileSync(join(VOICES, e.file)).toString('base64');
    await st.ev(`(async()=>{const a=window.__app,s=a.P.scenes[${spoken[k].i}];
      const f=new File([Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0))],${JSON.stringify(e.file)},{type:'audio/mpeg'});
      const id=await a.loadAudio(f);a.MEDIA[id].name='Baby Says · '+${JSON.stringify(e.name + ' · ' + e.voice)};
      s.voice.media=id;s.voice.delay=.15;s.voice.words=${JSON.stringify(e.words.map(w => ({ t0: w.t0, t1: w.t1, w: w.w })))};s.voice.wordsFor=id;a.fitVoice(s)})()`);
    if ((k + 1) % 20 === 0) console.log(`  voices ${k + 1}/${manifest.length}`);
  }

  // Painted backgrounds: every scene takes the one of the next spoken line (a direction line or the opening title shows
  // where the talk is about to happen); the closing scenes keep the last one.
  const bgIds = {};
  for (const f of [...new Set(bgOfLine.filter(Boolean))]) {
    const bp = artFile('bg', f); if (!bp) { console.log(`  (no ${f}.png yet in art/${name}/bg or art/shared/bg: the studio draws its own room there)`); continue; }
    const q = picture(bp, f);
    bgIds[f] = await st.ev(`(async()=>{const a=window.__app,f=new File([Uint8Array.from(atob('${q.b64}'),c=>c.charCodeAt(0))],'${q.name}',{type:'${q.type}'});return await a.loadVisual(f)})()`);
  }
  const sceneBg = built.map((_, i) => { const k = spoken.findIndex(s => s.i >= i); return bgIds[bgOfLine[k < 0 ? spoken.length - 1 : k]] || ''; });
  // Foreground layers (art/<name>/fg/<bg>.png, make-foreground-layer.py): the table and what stands on it, drawn over
  // the family so they sit behind it.
  // art/<name>/fg/<bg>-front.png: one object someone is IN (a bathtub), drawn over the cast without seating anyone at it.
  const fgIds = {}, frontIds = [];
  for (const f of Object.keys(bgIds)) {
    const front = artFile('fg', `${f}-front`), fp = front || artFile('fg', f);
    if (!fp) continue;
    if (front) frontIds.push(bgIds[f]);
    const b64 = readFileSync(fp).toString('base64');
    fgIds[bgIds[f]] = await st.ev(`(async()=>{const a=window.__app,f=new File([Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0))],'fg-${f}.png',{type:'image/png'});return await a.loadVisual(f)})()`);
  }
  const painted = await st.ev(`(()=>{const a=window.__app,ids=${JSON.stringify(sceneBg)},fg=${JSON.stringify(fgIds)},fr=${JSON.stringify(frontIds)};let n=0;
    a.P.scenes.forEach((s,i)=>{if(s.bg.type==='stick'&&ids[i]){s.bg.place='media';s.bg.bgMedia=ids[i];if(fg[ids[i]]){s.bg.bgFg=fg[ids[i]];if(fr.includes(ids[i]))s.bg.bgFgFront=1}n++}});return n})()`);
  console.log(`${Object.keys(bgIds).length} painted backgrounds (${Object.keys(fgIds).length} with a foreground) on ${painted} scenes`);
  const aims = spoken.map((s, k) => aimOfLine[k] && { i: s.i, ...aimOfLine[k] }).filter(Boolean);
  const aimed = await st.ev(`(()=>{const a=window.__app;let n=0;for(const q of ${JSON.stringify(aims)}){const s=a.P.scenes[q.i],c=(s.bg.cast||[]).find(c=>c.id===s.bg.who);if(c){c.aim={x:q.x,y:q.y,...(q.r?{r:q.r}:{})};c.act='point';n++}}return n})()`);
  console.log(`${aimed}/${aims.length} pointing lines aimed`);
  const looks = spoken.map((s, k) => lookOfLine[k] && { i: s.i, ...lookOfLine[k] }).filter(Boolean);
  if (looks.length) await st.ev(`(()=>{const a=window.__app;for(const q of ${JSON.stringify(looks)})a.P.scenes[q.i].bg.camAt={x:q.x,y:q.y,...(q.z?{z:q.z}:{}),...(q.r?{r:q.r}:{})};return 1})()`);
  const held = built.map((_, i) => { const k = spoken.findIndex(q => q.i >= i); return poseOfLine[k < 0 ? spoken.length - 1 : k]; });
  // dy, sc and rot are tuned to the painted picture (a crib, a bed at a slant); without it the studio draws its own room,
  // where they would leave a lying baby floating in mid-air, so only the act, place across and facing are kept, and someone lying down goes onto the studio's own bed
  // at the right edge of its drawn bedroom.
  const painted0 = sceneBg.map(Boolean);
  // On a painted room the studio's own size (people 62% of the picture high) makes them taller than the crib and the door
  // (user: "chân thực và đẹp hơn"): everyone there is drawn at PSC of it, unless "@pose … sc=" says otherwise.
  const PSC = .8;
  const posed = await st.ev(`(()=>{const a=window.__app,H=${JSON.stringify(held)},PB=${JSON.stringify(painted0)},PSC=${PSC};let n=0;a.P.scenes.forEach((s,i)=>{const ps=H[i]||{};if(s.bg.type!=='stick')return;
    /* the opening title shows only who is in the first section (no dog in the hospital room), when its "@pose" lines say who that is */
    if(s.bg.title&&Object.keys(ps).length)s.bg.cast=(s.bg.cast||[]).filter(c=>{const ch=a.P.chars.find(z=>z.id===c.id);return ch&&ps[ch.name]});
    /* a held pose brings its character into the scene even when the line does not name them (John asleep in his basket) */
    for(const nm in ps){const ch=a.P.chars.find(z=>z.name===nm);if(ch&&!(s.bg.cast||[]).some(c=>c.id===ch.id))(s.bg.cast=s.bg.cast||[]).push({id:ch.id,act:'idle'})}
    for(const c of s.bg.cast||[]){const ch=a.P.chars.find(z=>z.id===c.id),q=ch&&ps[ch.name];if(PB[i]&&c.sc==null)c.sc=PSC;if(q){if(q.act!=='.')c.act=q.act;for(const k of['at','dy','sc','face','rot'])if(q[k]!=null&&(PB[i]||!['dy','sc','rot'].includes(k)))c[k]=q[k];if(!PB[i]&&q.act==='lie'&&ch.species!=='dog'){c.at=.875;c.dy=-.15;c.sc=ch.wrap?1:.75/* a newborn is already drawn small */;c.rot=90}n++}}});return n})()`);
  console.log(`${posed} held poses`);
  if (noSubs) console.log(`${await st.ev(`(()=>{let n=0;for(const s of window.__app.P.scenes){const k=s.texts.length;s.texts=s.texts.filter(t=>t.role!=='sub');n+=k-s.texts.length}return n})()`)} burned-in subtitles left out`);

  const card = readFileSync(join(OUT, 'end-card.png')).toString('base64');
  const info = await st.ev(`(async()=>{const a=window.__app,P=a.P;
    const f=new File([Uint8Array.from(atob('${card}'),c=>c.charCodeAt(0))],'end-card.png',{type:'image/png'});
    const id=await a.loadVisual(f);P.scenes.push(a.newScene({dur:6,bg:{...a.newScene().bg,type:'media',media:id,fit:'cover',motion:'none'/* still: a zoom pushed the text and phone off the edges */}}));
    a.commit();a.renderAll();await a.moodMusic('tre');P.music.vol=.12;a.renderAll();
    const tl=a.TL();return {dur:a.total(),w:P.w,h:P.h,starts:tl.map(x=>x.start),music:!!a.MEDIA[P.music.media]}})()`);
  console.log(`video ${info.dur.toFixed(1)} s at ${info.w}x${info.h}, music ${info.music ? 'on' : 'off'}`);

  // YouTube chapters: the opening title at 0:00, then the first line of every later section.
  const firstLine = chapters.map((_, c) => sectionOfLine.indexOf(c));
  const marks = chapters.map((t, c) => ({ t: c === 0 ? 0 : Math.floor(info.starts[spoken[firstLine[c]].i]), title: t }));
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'chapters.json'), JSON.stringify({ duration: info.dur, chapters: marks }, null, 1));
  await writeSubs(info, spoken);

  // Thumbnail source: the opening scene (whole family, waving and jumping) without its title text or any speech bubble.
  const th = await st.ev(`(()=>{const a=window.__app,s=a.P.scenes[0],keep=s.bg.title;s.bg.title='';const R=a.mkR(1),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;
    a.renderFrame(c.getContext('2d'),R,${info.starts[0]}+2.4/* both parents beaming, Dad cheering: at 1.3 he looked startled */,null,false);s.bg.title=keep;return c.toDataURL('image/png')})()`);
  writeFileSync(join(OUT, 'thumb-source.png'), Buffer.from(th.split(',')[1], 'base64'));

  // Copies a blob held by the page (window[key]) to a file, in pieces small enough for one CDP message.
  const pullBlob = async (key, file) => {
    const size = await st.ev(`window.${key}.size`), CH = 6 << 20, parts = [];
    for (let o = 0; o < size; o += CH) {
      parts.push(Buffer.from(await st.ev(`(async()=>{const u=new Uint8Array(await window.${key}.slice(${o},${o + CH}).arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)})()`), 'base64'));
    }
    writeFileSync(file, Buffer.concat(parts));
    return size;
  };

  if (projectOnly) {
    const projectTitle = (readFileSync(scriptPath, 'utf8').match(/^Title:\s*(.+)$/m) || [, name])[1].trim();
    // The made-up music lives only as sound in memory: the package would store it as a ~90 MB WAV, so it goes out as AAC.
    await st.ev(`(()=>{const b=window.__app.MEDIA[window.__app.P.music.media].buf,ch=b.numberOfChannels,n=b.length,v=new DataView(new ArrayBuffer(44+n*ch*2)),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
      w(0,'RIFF');v.setUint32(4,36+n*ch*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*ch*2,true);
      const d=[...Array(ch)].map((_,c)=>b.getChannelData(c));let o=44;for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const x=Math.max(-1,Math.min(1,d[c][i]));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}
      window.__wav=new Blob([v.buffer],{type:'audio/wav'});return 1})()`);
    await pullBlob('__wav', join(TMP, 'music.wav'));
    execFileSync(FF, ['-y', '-loglevel', 'error', '-i', join(TMP, 'music.wav'), '-c:a', 'aac', '-b:a', '128k', join(TMP, 'music.m4a')]);
    const mb64 = readFileSync(join(TMP, 'music.m4a')).toString('base64');
    await st.ev(`(async()=>{const a=window.__app,f=new File([Uint8Array.from(atob('${mb64}'),c=>c.charCodeAt(0))],'nhac-nen.m4a',{type:'audio/mp4'});a.P.music.media=await a.loadAudio(f);a.P.name=${JSON.stringify(projectTitle)};a.commit();a.renderAll();window.__zip=await a.exportFull();return 1})()`);
    const file = join(OUT, `${name}.zip`), size = await pullBlob('__zip', file);
    rmSync(TMP, { recursive: true, force: true });
    console.log(`${file} · ${(size / 1048576).toFixed(1)} MB · copy it to the studio's mau/ folder`);
  } else if (framesOnly) {
    const dir = join(OUT, 'frames'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
    const pick = [0, ...spoken.map(s => s.i), info.starts.length - 2, info.starts.length - 1];
    for (const i of pick) {
      const t = info.starts[i] + (i === info.starts.length - 1 ? 3 : 1.2);
      const d = await st.ev(`(()=>{const a=window.__app,R=a.mkR(.5),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,${t},null,false);return c.toDataURL('image/jpeg',.8)})()`);
      writeFileSync(join(dir, `${String(i).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    // and the very start, while the cast pops in: what shows there is the poster frame before the video plays
    for (const t of [.05, .25]) {
      const d = await st.ev(`(()=>{const a=window.__app,R=a.mkR(.5),c=document.createElement('canvas');c.width=R.a.width;c.height=R.a.height;a.renderFrame(c.getContext('2d'),R,${info.starts[0] + t},null,false);return c.toDataURL('image/jpeg',.8)})()`);
      writeFileSync(join(dir, `start-${t}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    console.log(`frames -> ${dir}`);
  } else {
    const t0 = Date.now();
    const meta = await st.ev(`(async()=>{const a=window.__app;let n=0;const out=await a.encodeVideo(m=>{if(++n%600===0)console.log('[build] '+m)},()=>{});
      window.__blob=out.blob;return {size:out.blob.size,W:out.W,H:out.H,fps:out.fps,tot:out.tot,acodec:out.acodec}})()`);
    const file = join(OUT, `${name}${noSubs ? '-no-subs' : ''}.mp4`);
    await pullBlob('__blob', file);
    console.log(`${file} · ${meta.W}x${meta.H} · ${meta.fps} fps · ${meta.tot.toFixed(1)} s · audio ${meta.acodec} · ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
} finally {
  await st.close();
}
