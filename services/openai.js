import axios from 'axios';
import config from '../config/index.js';

export const PARTICIPANT_AI = 'AI';
export const PARTICIPANT_HUMAN = 'Human';

export const FINISH_REASON_STOP = 'stop';
export const FINISH_REASON_LENGTH = 'length';

export const IMAGE_SIZE_256 = '256x256';
export const IMAGE_SIZE_512 = '512x512';
export const IMAGE_SIZE_1024 = '1024x1024';

const instance = axios.create({
  baseURL: 'https://api.openai.com',
  timeout: config.OPENAI_TIMEOUT,
  headers: {
    'Accept-Encoding': 'gzip, deflate, compress',
  },
});

instance.interceptors.request.use((c) => {
  c.headers.Authorization = `Bearer ${config.OPENAI_API_KEY}`;
  return c;
});

const createCompletion = ({
  model = config.OPENAI_COMPLETION_MODEL,
  prompt,
  maxTokens = config.OPENAI_COMPLETION_MAX_TOKENS,
}) => instance.post('/v1/responses', {
  model,
  instructions: 'Respond only as the assistant. Do not write the human’s next turn or add speaker labels.',
  input: prompt,
  max_output_tokens: maxTokens,
  store: false,
});

const readCompletion = (data) => {
  const lengthLimited = data.status === 'incomplete'
    && data.incomplete_details?.reason === 'max_output_tokens';
  if (data.status !== 'completed' && !lengthLimited) {
    throw new Error('OpenAI did not complete the text response');
  }
  const text = (data.output || [])
    .filter((item) => item.type === 'message' && item.role === 'assistant')
    .flatMap((item) => item.content || [])
    .filter((part) => part.type === 'output_text' || part.type === 'refusal')
    .map((part) => (part.type === 'refusal' ? part.refusal : part.text))
    .join('\n')
    .trim();
  if (!text) throw new Error('OpenAI returned no text');
  return { text, finishReason: lengthLimited ? FINISH_REASON_LENGTH : FINISH_REASON_STOP };
};

const createImage = ({
  prompt,
  n = 1,
  size = IMAGE_SIZE_256,
}) => instance.post('/v1/images/generations', {
  prompt,
  n,
  size,
});

export {
  createCompletion,
  readCompletion,
  createImage,
};
