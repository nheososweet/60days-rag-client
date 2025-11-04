/**
 * API Client for backend communication
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3201';

export class ChatAPI {
    /**
     * Send message with SSE streaming
     */
    static async streamChat(
        message: string,
        options: {
            model?: string;
            temperature?: number;
            maxTokens?: number;
            systemInstruction?: string;
            thinkingBudget?: number;
            includeThoughts?: boolean;
            conversationId?: string;
        },
        onChunk: (data: any) => void,
        onError: (error: Error) => void,
        onComplete: () => void
    ): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/chat/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message,
                    model: options.model,
                    temperature: options.temperature,
                    max_tokens: options.maxTokens,
                    system_instruction: options.systemInstruction,
                    thinking_budget: options.thinkingBudget,
                    include_thoughts: options.includeThoughts,
                    conversation_id: options.conversationId,
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();

            if (!reader) {
                throw new Error('Response body is null');
            }

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    onComplete();
                    break;
                }

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            onChunk(data);

                            if (data.done) {
                                onComplete();
                                return;
                            }
                        } catch (e) {
                            console.error('Error parsing SSE data:', e);
                        }
                    }
                }
            }
        } catch (error) {
            onError(error as Error);
        }
    }

    /**
     * Check API health
     */
    static async checkHealth(): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/chat/health`);
            return response.ok;
        } catch {
            return false;
        }
    }
}
