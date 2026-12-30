export async function* readChatStream(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pending = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error('Chat ended without a completion event');
      pending += decoder.decode(value, { stream: true });
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop() ?? '';
      for (const frame of frames) {
        const data = frame.split(/\r?\n/)
          .filter(line => line.startsWith('data:'))
          .map(line => line.slice(5).trimStart()).join('\n');
        if (!data) continue;
        if (data === '[DONE]') return;
        const event = JSON.parse(data);
        if (typeof event.token === 'string') yield { token: event.token as string };
        else if (Array.isArray(event.sources)) {
          yield { sources: event.sources.filter((p: number) => Number.isInteger(p) && p > 0) as number[] };
        } else throw new Error('Invalid chat event');
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
