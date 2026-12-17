import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { VOICE } from '~/config/constants';
import { env } from '~/config/env';

export const voiceEnabled = () => Boolean(env.vieneuUrl || env.geminiApiKey);

interface Step {
  type: string;
  content?: { type: string; data?: string }[];
}

/** Đổi chữ thành tiếng (WAV): app VieNeu tự chạy nếu có khai báo, không thì Gemini. */
export const synthesize = (text: string, model: string) => (env.vieneuUrl ? fromVieneu(text) : fromGemini(text, model));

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
export function cachedVoice(text: string) {
  const key = createHash('sha256')
    .update(
      [env.vieneuUrl ? JSON.stringify(VOICE.local) : VOICE.questionModel + VOICE.name + VOICE.style, text].join('\n'),
    )
    .digest('hex');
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
