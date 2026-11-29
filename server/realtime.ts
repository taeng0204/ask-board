interface SseClient {
  controller: ReadableStreamDefaultController<Uint8Array>;
  heartbeat: ReturnType<typeof setInterval>;
}

const encoder = new TextEncoder();

class RealtimeHub {
  private clients = new Set<SseClient>();

  get viewerCount(): number {
    return this.clients.size;
  }

  createStream(initialPayload: unknown): Response {
    let clientRef: SseClient | null = null;

    const stream = new ReadableStream<Uint8Array>({
      start: (controller) => {
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(': ping\n\n'));
          } catch {
            this.remove(clientRef);
          }
        }, 15_000);

        clientRef = { controller, heartbeat };
        this.clients.add(clientRef);

        // Send initial state immediately
        this.sendToClient(clientRef, 'state', initialPayload);
        // Broadcast updated viewer count to all connected clients
        this.broadcast('viewers', { count: this.clients.size });
      },
      cancel: () => {
        this.remove(clientRef);
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  }

  private remove(client: SseClient | null): void {
    if (!client) return;
    if (this.clients.delete(client)) {
      clearInterval(client.heartbeat);
      this.broadcast('viewers', { count: this.clients.size });
    }
  }

  private sendToClient(client: SseClient, event: string, data: unknown): void {
    const chunk = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    try {
      client.controller.enqueue(encoder.encode(chunk));
    } catch {
      this.remove(client);
    }
  }

  broadcast(event: string, data: unknown): void {
    const chunk = encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    for (const client of Array.from(this.clients)) {
      try {
        client.controller.enqueue(chunk);
      } catch {
        this.remove(client);
      }
    }
  }
}

export const realtimeHub = new RealtimeHub();
