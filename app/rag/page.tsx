'use client';

import { useState, useEffect, useRef } from 'react';
import { queryRAGStream, Source } from '@/lib/api/rag';
import { Navigation } from '@/components/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
    FileText,
    Send,
    Loader2,
    BookOpen,
    Clock,
    User,
    Bot,
    Database,
    ChevronDown,
    ChevronUp,
    Trash2,
    Sparkles,
} from 'lucide-react';

interface Message {
    id: string;
    type: 'user' | 'assistant';
    content: string;
    sources?: Source[];
    metadata?: {
        chunks_used: number;
        processing_time_seconds: number;
    };
    timestamp: Date;
    loadingState?: 'waiting' | 'sources' | 'streaming' | 'done';
}

export default function RAGChatPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [streamingSources, setStreamingSources] = useState<Source[]>([]);
    const [streamingAnswer, setStreamingAnswer] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const clearChat = () => {
        setMessages([]);
    };

    // Auto-scroll to bottom when new messages arrive or streaming
    useEffect(() => {
        const timer = setTimeout(() => {
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [messages, isLoading, messages.length]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const question = input.trim();
        setInput('');
        setIsLoading(true);
        setStreamingSources([]);
        setStreamingAnswer('');

        // Reset textarea height
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        // Add user message
        const userMessage: Message = {
            id: Date.now().toString(),
            type: 'user',
            content: question,
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMessage]);

        // Add loading assistant message
        const loadingMessage: Message = {
            id: (Date.now() + 1).toString(),
            type: 'assistant',
            content: '',
            timestamp: new Date(),
            loadingState: 'waiting',
        };
        setMessages((prev) => [...prev, loadingMessage]);

        // Use refs to capture streaming data
        let collectedSources: Source[] = [];
        let collectedAnswer = '';

        try {
            // Stream RAG response
            await queryRAGStream(
                { question, n_results: 5 },
                {
                    onSources: (sources) => {
                        collectedSources = sources;
                        setStreamingSources(sources);
                        // Update loading state to sources
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === loadingMessage.id
                                    ? { ...msg, sources, loadingState: 'sources' }
                                    : msg
                            )
                        );
                    },
                    onAnswerChunk: (chunk) => {
                        collectedAnswer += chunk;
                        setStreamingAnswer(collectedAnswer);
                        // Update loading state to streaming and add content
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === loadingMessage.id
                                    ? { ...msg, content: collectedAnswer, loadingState: 'streaming' }
                                    : msg
                            )
                        );
                    },
                    onDone: (metadata) => {
                        // Final update with complete data
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === loadingMessage.id
                                    ? {
                                        ...msg,
                                        content: collectedAnswer,
                                        sources: collectedSources,
                                        metadata: {
                                            chunks_used: metadata.chunks_used,
                                            processing_time_seconds: metadata.processing_time_seconds,
                                        },
                                        loadingState: 'done',
                                    }
                                    : msg
                            )
                        );
                        setStreamingSources([]);
                        setStreamingAnswer('');
                        setIsLoading(false);
                    },
                    onError: (error) => {
                        console.error('RAG error:', error);
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === loadingMessage.id
                                    ? { ...msg, content: `Error: ${error}`, loadingState: 'done' }
                                    : msg
                            )
                        );
                        setStreamingSources([]);
                        setStreamingAnswer('');
                        setIsLoading(false);
                    },
                }
            );
        } catch (error) {
            console.error('Failed to query RAG:', error);
            setStreamingSources([]);
            setStreamingAnswer('');
            setIsLoading(false);
        }
    };

    return (
        <>
            <Navigation />
            <div className="h-screen flex flex-col bg-gray-950 pt-16">
                {/* Header */}
                <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm shrink-0">
                    <div className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 max-w-7xl mx-auto gap-2">
                        <div className="min-w-0 flex-1">
                            <h1 className="text-base sm:text-xl font-bold text-gray-100 flex items-center gap-1.5 sm:gap-2">
                                <BookOpen className="h-5 w-5" />
                                <span className="truncate">RAG Chat</span>
                                <span className="text-xs sm:text-sm font-normal px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
                                    Beta
                                </span>
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-400 hidden sm:block">
                                Ask questions about your documents 📚
                            </p>
                        </div>
                        {messages.length > 0 && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearChat}
                                disabled={isLoading}
                                className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-200 h-8 sm:h-9 px-2 sm:px-3"
                            >
                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
                                <span className="hidden sm:inline">Clear</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Messages - LIKE CHAT PAGE */}
                <div className="flex-1 overflow-y-auto px-2 sm:px-4 bg-gray-950">
                    <div className="max-w-4xl mx-auto py-3 sm:py-4 space-y-3 sm:space-y-4">
                        {messages.length === 0 && (
                            <div className="flex items-center justify-center p-8 min-h-[calc(100vh-300px)]">
                                <div className="text-center space-y-3">
                                    <div className="w-16 h-16 mx-auto rounded-full bg-gray-800/50 flex items-center justify-center border border-gray-700">
                                        <BookOpen className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-200">Start a Conversation</h3>
                                        <p className="text-sm text-gray-400 mt-1">
                                            Ask questions about your uploaded documents 📚
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {messages.map((message) => (
                            <MessageBubble key={message.id} message={message} />
                        ))}
                        <div ref={messagesEndRef} className="h-3 sm:h-4" />
                    </div>
                </div>

                {/* Input - LIKE CHAT PAGE */}
                <div className="border-t border-gray-800 bg-gray-950/50 backdrop-blur-sm p-2 sm:p-4 shrink-0">
                    <div className="max-w-4xl mx-auto">
                        <div className="relative">
                            <div className="flex gap-2 sm:gap-3 items-end bg-gray-900/80 border border-gray-700 rounded-2xl p-2 sm:p-3 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                                {/* AI Icon - Hidden on mobile */}
                                <div className="shrink-0 pb-1 hidden sm:block">
                                    <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                        <Sparkles className="h-4 w-4 text-white" />
                                    </div>
                                </div>

                                {/* Textarea */}
                                <textarea
                                    ref={textareaRef}
                                    value={input}
                                    onChange={(e) => {
                                        setInput(e.target.value);
                                        // Auto-resize textarea
                                        e.target.style.height = 'auto';
                                        e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSubmit(e);
                                        }
                                    }}
                                    placeholder={isLoading ? 'Waiting for response...' : 'Ask a question about your documents...'}
                                    disabled={isLoading}
                                    rows={1}
                                    className={cn(
                                        'flex-1 resize-none bg-transparent border-none outline-none',
                                        'text-sm text-gray-100 placeholder:text-gray-500',
                                        'max-h-[200px] overflow-y-auto py-2',
                                        'disabled:cursor-not-allowed disabled:opacity-50',
                                        'scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent'
                                    )}
                                />

                                {/* Send Button */}
                                <Button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        if (input.trim() && !isLoading) {
                                            handleSubmit(e);
                                        }
                                    }}
                                    disabled={isLoading || !input.trim()}
                                    size="icon"
                                    className={cn(
                                        'h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0',
                                        'bg-linear-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
                                        'disabled:opacity-50 disabled:cursor-not-allowed',
                                        'transition-all duration-200',
                                        'shadow-lg shadow-blue-500/20'
                                    )}
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                                    ) : (
                                        <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                                    )}
                                </Button>
                            </div>
                        </div>

                        {/* Hint Text */}
                        <div className="flex items-center justify-between mt-2 px-1">
                            <p className="text-xs text-gray-500 hidden sm:block">
                                <kbd className="px-1.5 py-0.5 text-xs bg-gray-800 border border-gray-700 rounded">Enter</kbd> to send •
                                <kbd className="px-1.5 py-0.5 text-xs bg-gray-800 border border-gray-700 rounded ml-1">Shift + Enter</kbd> for new line
                            </p>
                            {input.length > 0 && (
                                <p className="text-xs text-gray-500 sm:ml-auto">
                                    {input.length} characters
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function MessageBubble({ message }: { message: Message }) {
    const [isSourcesExpanded, setIsSourcesExpanded] = useState(true);
    const isUser = message.type === 'user';
    const formattedTime = message.timestamp.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <div
            className={cn(
                'flex gap-2 sm:gap-3 mb-3 sm:mb-4 animate-in fade-in slide-in-from-bottom-2',
                isUser ? 'flex-row-reverse' : 'flex-row'
            )}
        >
            {/* Avatar */}
            <div
                className={cn(
                    'shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center',
                    isUser
                        ? 'bg-blue-600 dark:bg-blue-500 text-white'
                        : 'bg-purple-600 dark:bg-purple-500 text-white'
                )}
            >
                {isUser ? (
                    <User size={16} className="sm:w-[18px] sm:h-[18px]" />
                ) : (
                    <Bot size={16} className="sm:w-[18px] sm:h-[18px]" />
                )}
            </div>

            {/* Message Content */}
            <div className={cn('flex-1 max-w-[85%] sm:max-w-[80%]', isUser && 'flex justify-end')}>
                <div className="space-y-2">
                    {/* Waiting State */}
                    {!isUser && message.loadingState === 'waiting' && (
                        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                                <span className="text-sm text-gray-300">Searching documents...</span>
                            </div>
                        </div>
                    )}

                    {/* Sources Section (like Thinking) */}
                    {!isUser && (message.sources || message.loadingState === 'sources') && (
                        <div className="bg-blue-950/40 border border-blue-800/50 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsSourcesExpanded(!isSourcesExpanded)}
                                className="w-full flex items-center justify-between gap-2 p-3 hover:bg-blue-900/20 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    {message.loadingState === 'sources' && !message.content ? (
                                        <>
                                            <Database className="h-4 w-4 text-blue-400 animate-pulse" />
                                            <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                                            <span className="text-xs font-medium text-blue-400">
                                                Finding relevant documents...
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="h-4 w-4 text-blue-400" />
                                            <span className="text-xs font-medium text-blue-400">
                                                Document Sources ({message.sources?.length || 0})
                                            </span>
                                        </>
                                    )}
                                </div>
                                {message.sources && message.sources.length > 0 && (
                                    <div className="flex items-center gap-1 text-blue-400">
                                        {isSourcesExpanded ? (
                                            <ChevronUp className="h-4 w-4" />
                                        ) : (
                                            <ChevronDown className="h-4 w-4" />
                                        )}
                                    </div>
                                )}
                            </button>
                            {message.sources && message.sources.length > 0 && isSourcesExpanded && (
                                <div className="px-3 pb-3 space-y-2">
                                    {message.sources.map((source, idx) => (
                                        <SourceCard key={idx} source={source} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Main Message */}
                    {(isUser || message.content || message.loadingState === 'streaming') && (
                        <div
                            className={cn(
                                'rounded-lg px-3 py-2 sm:px-4 sm:py-3',
                                isUser
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-800 text-gray-100'
                            )}
                        >
                            {isUser ? (
                                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            ) : (
                                <>
                                    {message.content && (
                                        <div className="prose prose-sm prose-invert max-w-none">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                components={{
                                                    code: ({ className, children, ...props }) => {
                                                        const match = /language-(\w+)/.exec(
                                                            className || ''
                                                        );
                                                        const isInline = !match;
                                                        return isInline ? (
                                                            <code
                                                                className="bg-gray-700/50 text-blue-300 px-1.5 py-0.5 rounded text-xs font-mono"
                                                                {...props}
                                                            >
                                                                {children}
                                                            </code>
                                                        ) : (
                                                            <pre className="bg-gray-900/50 border border-gray-700 rounded-lg p-3 overflow-x-auto">
                                                                <code className={className} {...props}>
                                                                    {children}
                                                                </code>
                                                            </pre>
                                                        );
                                                    },
                                                }}
                                            >
                                                {message.content}
                                            </ReactMarkdown>
                                        </div>
                                    )}

                                    {/* Streaming Indicator */}
                                    {message.loadingState === 'streaming' && (
                                        <div className="flex items-center gap-2 mt-2 text-blue-400">
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                            <span className="text-xs">Generating response...</span>
                                        </div>
                                    )}

                                    {/* Metadata */}
                                    {message.metadata && message.loadingState === 'done' && (
                                        <div className="flex gap-4 mt-3 pt-3 border-t border-gray-700 text-xs text-gray-400">
                                            <div className="flex items-center gap-1">
                                                <FileText className="h-3 w-3" />
                                                <span>{message.metadata.chunks_used} chunks</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                <span>{message.metadata.processing_time_seconds}s</span>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {/* Timestamp */}
                    <div className={cn('text-xs text-gray-500 px-1', isUser && 'text-right')}>
                        {formattedTime}
                    </div>
                </div>
            </div>
        </div>
    );
}

function SourceCard({ source }: { source: Source }) {
    const similarityPercent = (source.similarity * 100).toFixed(1);
    const isHighSimilarity = source.similarity > 0.7;

    return (
        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-3 text-sm">
            <div className="flex items-start gap-2">
                <FileText className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-medium text-blue-400">
                            [Source {source.source_number}]
                        </span>
                        {source.metadata.filename && (
                            <span className="text-xs text-gray-400 truncate">
                                {source.metadata.filename}
                            </span>
                        )}
                        <Badge
                            variant={isHighSimilarity ? 'default' : 'secondary'}
                            className={cn(
                                'ml-auto text-xs',
                                isHighSimilarity
                                    ? 'bg-green-600/20 text-green-400 border-green-500/30'
                                    : 'bg-gray-600/20 text-gray-400 border-gray-500/30'
                            )}
                        >
                            {similarityPercent}% match
                        </Badge>
                    </div>
                    <p className="text-xs text-gray-300 line-clamp-3">{source.text_preview}</p>
                </div>
            </div>
        </div>
    );
}
