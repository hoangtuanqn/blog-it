import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { VOICE } from '~/config/constants';
import { env } from '~/config/env';

const useEleven = () => Boolean(env.elevenApiKey && env.elevenVoiceId);
export const voiceEnabled = () => useEleven() || Boolean(env.vieneuUrl || env.geminiApiKey);

export const transcribeEnabled = () => Boolean(env.elevenApiKey);

/** Chép lời một đoạn ghi âm tiếng Việt, có xen thuật ngữ tiếng Anh. */
export async function transcribe(audio: Buffer, type: string, terms: string[] = [], request = fetch) {
  const { url, model } = VOICE.transcribe;
  const form = new FormData();
  form.append('model_id', model);
  form.append('language_code', 'vi');
  form.append('tag_audio_events', 'false');
  for (const term of terms) form.append('keyterms', term);
  form.append('file', new Blob([new Uint8Array(audio)], { type }), 'answer');
  const response = await request(url, {
    method: 'POST',
    headers: { 'xi-api-key': env.elevenApiKey ?? '' },
    body: form,
    signal: AbortSignal.timeout(VOICE.timeoutMs),
  });
  if (!response.ok) throw new Error(`Transcribe failed: ${response.status}`);
  const { text } = (await response.json()) as { text?: string };
  return text?.trim() ?? '';
}

interface Step {
  type: string;
  content?: { type: string; data?: string }[];
}

/** Đổi chữ thành tiếng (WAV): ElevenLabs, rồi app VieNeu tự chạy, rồi Gemini, tùy cái nào được khai báo. */
export function synthesize(text: string, model: string) {
  if (useEleven()) return fromElevenLabs(text);
  return env.vieneuUrl ? fromVieneu(text) : fromGemini(text, model);
}

export async function fromElevenLabs(text: string, request = fetch) {
  const { url, model, speed } = VOICE.eleven;
  const response = await request(`${url}/${env.elevenVoiceId}?output_format=wav_24000`, {
    method: 'POST',
    headers: { 'xi-api-key': env.elevenApiKey ?? '', 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: model, language_code: 'vi', voice_settings: { speed } }),
    signal: AbortSignal.timeout(VOICE.timeoutMs),
  });
  if (!response.ok) throw new Error(`Voice failed: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function fromVieneu(text: string) {
  const response = await fetch(`${env.vieneuUrl}/api/tts/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice_id: VOICE.local.name, speed: VOICE.local.speed }),
    signal: AbortSignal.timeout(VOICE.timeoutMs),
  });
  if (!response.ok) throw new Error(`Voice failed: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

export async function fromGemini(text: string, model: string, request = fetch): Promise<Buffer> {
  const response = await request(VOICE.url, {
    method: 'POST',
    headers: { 'x-goog-api-key': env.geminiApiKey ?? '', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      input: [
        {
          type: 'user_input',
          content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: VOICE.style }] }],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice: VOICE.name }] },
    }),
    signal: AbortSignal.timeout(VOICE.timeoutMs),
  });
  if (!response.ok) throw new Error(`Voice failed: ${response.status}`);
  const { steps } = (await response.json()) as { steps?: Step[] };
  const audio = steps
    ?.filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .filter((part) => part.type === 'audio')
    .at(-1);
  if (!audio?.data) throw new Error('Voice returned no audio');
  return Buffer.from(audio.data, 'base64');
}

const pending = new Map<string, Promise<Buffer>>();

/** Câu cố định chỉ tạo một lần: lưu ra đĩa, lần sau đọc lại. Đổi giọng hay kiểu đọc thì tự tạo bản mới. */
function cacheTag() {
  if (useEleven()) return JSON.stringify([env.elevenVoiceId, VOICE.eleven]);
  return env.vieneuUrl ? JSON.stringify(VOICE.local) : VOICE.questionModel + VOICE.name + VOICE.style;
}

export function cachedVoice(text: string) {
  const key = createHash('sha256').update([cacheTag(), text].join('\n')).digest('hex');
  const file = path.join(env.voiceDir, `${key}.wav`);
  const running =
    pending.get(key) ??
    fs
      .readFile(file)
      .catch(async () => {
        const audio = await synthesize(text, VOICE.questionModel);
        await fs.mkdir(env.voiceDir, { recursive: true });
        // ghi ra file tạm rồi đổi tên, để không ai đọc phải file đang ghi dở
        await fs.writeFile(`${file}.tmp`, audio);
        await fs.rename(`${file}.tmp`, file);
        return audio;
      })
      .finally(() => pending.delete(key));
  pending.set(key, running);
  return running;
}
