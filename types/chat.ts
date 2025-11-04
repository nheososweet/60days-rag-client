/**
 * Chat-related TypeScript types
 */

export type LoadingState = 'waiting' | 'thinking' | 'streaming' | null;

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    thinking?: string;
    timestamp: Date;
    isStreaming?: boolean;
    loadingState?: LoadingState;
}

export interface ChatSettings {
    model: string;
    temperature: number;
    maxTokens: number;
    systemInstruction: string;
    thinkingBudget: number;
    includeThoughts: boolean;
}

export interface StreamChunk {
    type: 'thought' | 'answer' | 'done' | 'error';
    chunk: string;
    done: boolean;
    conversation_id?: string;
    usage?: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
        thoughts_tokens: number;
    };
    has_thoughts?: boolean;
    error?: string;
}

export interface ChatRequest {
    message: string;
    conversation_id?: string;
    model?: string;
    temperature?: number;
    max_tokens?: number;
    system_instruction?: string;
    thinking_budget?: number;
    include_thoughts?: boolean;
}
