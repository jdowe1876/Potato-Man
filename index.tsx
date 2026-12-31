import {createRoot} from 'react-dom/client';
import App from './App';
import {
  AUDIO_PACK_FILENAME,
  AUDIO_PACK_FORMAT,
  AudioPackFile,
  base64ToArrayBuffer,
  CUSTOM_AUDIO_SLOTS,
  saveCustomAudioBytes,
} from './customAudioStore';

const BUNDLED_PACK_KEY = 'potato_sketch_bundled_pack_v1';

async function loadBundledAudioPack(): Promise<void> {
  try {
    if (window.localStorage.getItem(BUNDLED_PACK_KEY) === '1') {
      return;
    }
    const resp = await fetch(`./${AUDIO_PACK_FILENAME}`);
    if (!resp.ok) return;

    const pack = (await resp.json()) as Partial<AudioPackFile>;
    if (pack?.format !== AUDIO_PACK_FORMAT || !pack.slots) return;

    for (const slot of CUSTOM_AUDIO_SLOTS) {
      const entry = pack.slots[slot];
      if (!entry?.dataBase64) continue;
      try {
        const bytes = base64ToArrayBuffer(entry.dataBase64);
        await saveCustomAudioBytes(slot, bytes, {
          fileName: entry.fileName || `${slot}.mp3`,
          mimeType: entry.mimeType || 'audio/mpeg',
          updatedAt: entry.updatedAt || Date.now(),
        });
      } catch (err) {
        console.warn(`Could not save bundled audio slot "${slot}":`, err);
      }
    }

    window.localStorage.setItem(BUNDLED_PACK_KEY, '1');
  } catch (err) {
    console.warn('Could not auto-load bundled audio pack:', err);
  }
}

const root = createRoot(document.getElementById('root')!);

async function start() {
  if (window.localStorage.getItem(BUNDLED_PACK_KEY) !== '1') {
    root.render(
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          height: '100vh',
          background: '#fef9e7',
          color: '#3e2723',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '18px',
          fontWeight: 600,
        }}>
        Loading Potato Sketch audio...
      </div>,
    );
    await loadBundledAudioPack();
  }

  root.render(
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
      }}>
      <App />
    </div>,
  );
}

void start();
