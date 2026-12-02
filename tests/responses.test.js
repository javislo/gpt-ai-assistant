import { readCompletion } from '../services/openai.js';

const response = (parts, extra = {}) => ({
  status: 'completed',
  output: [
    { type: 'reasoning' },
    { type: 'message', role: 'assistant', content: parts },
  ],
  ...extra,
});

test('reads text from Responses message items', () => {
  expect(readCompletion(response([{ type: 'output_text', text: ' 你好 ' }]))).toEqual({
    text: '你好', finishReason: 'stop',
  });
});

test('keeps the continue option for truncated text', () => {
  expect(readCompletion(response([{ type: 'output_text', text: '部分內容' }], {
    status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' },
  }))).toEqual({ text: '部分內容', finishReason: 'length' });
});

test('surfaces a refusal rather than sending an empty LINE message', () => {
  expect(readCompletion(response([{ type: 'refusal', refusal: '無法回答' }])).text).toBe('無法回答');
  expect(() => readCompletion(response([]))).toThrow('no text');
});
