/**
 * RAG API Client - For document-based Q&A with streaming
 * 
 * Stream format:
 * 1. "sources" event: Retrieved document chunks (show as cards)
 * 2. "answer" events: Answer text chunks (stream like chat)
 * 3. "done" event: Final metadata
 */

export interface RAGQueryRequest {
    question: string;
    n_results?: number;
    document_id?: string | null;
    include_context?: boolean;
}

export interface Source {
    chunk_id: string;
    text: string;
    text_preview: string;
    distance: number;
    similarity: number;
    metadata: {
        filename?: string;
        chunk_index?: number;
        document_id?: string;
        [key: string]: any;
    };
    source_number: number;
}

export interface RAGQueryResponse {
    success: boolean;
    question: string;
    answer: string;
    sources: Source[];
    context_used: string | null;
    metadata: {
        chunks_used: number;
        total_chunks_available: number;
        context_length: number;
        answer_length: number;
        processing_time_seconds: number;
        model: string;
        embedding_model: string;
    };
}

export interface RAGStats {
    ready: boolean;
    total_documents: number;
    total_chunks: number;
    status: 'ready' | 'no_data' | 'error';
    message: string;
    collection_name: string;
    embedding_model: string;
    chat_model: string;
}

// Stream event types
export type RAGStreamEvent =
    | { type: 'sources'; chunks: Source[]; count: number; total_chunks_available: number }
    | { type: 'answer'; chunk: string; done: false }
    | { type: 'done'; done: true; metadata: RAGQueryResponse['metadata'] }
    | { type: 'error'; error: string; done: true };

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3201';

/**
 * Query RAG system (non-streaming)
 * Use this for simple cases or when you need full response at once
 */
export async function queryRAG(
    request: RAGQueryRequest
): Promise<RAGQueryResponse> {
    const response = await fetch(`${API_BASE}/api/rag/query`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
}

/**
 * Query RAG system with streaming (RECOMMENDED for UI)
 * 
 * Usage:
 * ```tsx
 * const [sources, setSources] = useState<Source[]>([]);
 * const [answer, setAnswer] = useState('');
 * 
 * await queryRAGStream(
 *   { question: 'What is...?', n_results: 5 },
 *   {
 *     onSources: (sources) => setSources(sources),
 *     onAnswerChunk: (chunk) => setAnswer(prev => prev + chunk),
 *     onDone: (metadata) => console.log('Done:', metadata),
 *     onError: (error) => console.error(error)
 *   }
 * );
 * ```
 */
export async function queryRAGStream(
    request: RAGQueryRequest,
    callbacks: {
        onSources?: (sources: Source[], total: number) => void;
        onAnswerChunk?: (chunk: string) => void;
        onDone?: (metadata: RAGQueryResponse['metadata']) => void;
        onError?: (error: string) => void;
    }
): Promise<void> {
    const response = await fetch(`${API_BASE}/api/rag/query/stream`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        callbacks.onError?.(error.detail || `HTTP ${response.status}`);
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    if (!response.body) {
        callbacks.onError?.('No response body');
        throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') continue;

                    try {
                        const event = JSON.parse(data) as RAGStreamEvent;

                        switch (event.type) {
                            case 'sources':
                                callbacks.onSources?.(event.chunks, event.total_chunks_available);
                                break;

                            case 'answer':
                                if (!event.done) {
                                    callbacks.onAnswerChunk?.(event.chunk);
                                }
                                break;

                            case 'done':
                                callbacks.onDone?.(event.metadata);
                                break;

                            case 'error':
                                callbacks.onError?.(event.error);
                                break;
                        }
                    } catch (e) {
                        console.error('Failed to parse SSE data:', data, e);
                    }
                }
            }
        }
    } finally {
        reader.releaseLock();
    }
}

/**
 * Get RAG system statistics
 * Check if documents are uploaded and system is ready
 */
export async function getRAGStats(): Promise<RAGStats> {
    const response = await fetch(`${API_BASE}/api/rag/stats`);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}
