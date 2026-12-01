// OpenAI Responses API adapter. Keep the checklist and deterministic checks in the route.
export async function analyzePdf(base64: string, filename: string, instructions: string, prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OpenAI API key is not configured for the drawing checker.');

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(110_000),
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-6.1-sol',
      store: false,
      instructions,
      reasoning: { effort: 'medium' },
      max_output_tokens: 16000,
      text: { format: { type: 'json_object' } },
      input: [{ role: 'user', content: [
        { type: 'input_file', filename, file_data: `data:application/pdf;base64,${base64}`, detail: 'high' },
        { type: 'input_text', text: prompt },
      ] }],
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    if (data.error?.code === 'insufficient_quota') throw new Error('OpenAI API billing quota is exhausted. Check the API project billing.');
    throw new Error(data.error?.message || `OpenAI analysis failed (${response.status}).`);
  }
  if (data.status !== 'completed') throw new Error('OpenAI analysis did not complete. Please try again.');
  const output = (data.output || []).filter((item: { type: string }) => item.type === 'message')
    .flatMap((item: { content?: { type: string; text?: string }[] }) => item.content || [])
    .filter((part: { type: string }) => part.type === 'output_text')
    .map((part: { text?: string }) => part.text || '').join('');
  if (!output.trim()) throw new Error('No analysis text returned from OpenAI.');
  return output.trim();
}
