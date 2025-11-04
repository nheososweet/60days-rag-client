/**
 * DocumentList Component - Hiển thị danh sách documents đã embedding
 * 
 * =============================================================================
 * LEARNING NOTES - QUẢN LÝ DOCUMENTS UI
 * =============================================================================
 * 
 * Component này hiển thị:
 * 1. List of documents từ vector DB
 * 2. Status của mỗi document (processing/completed/failed)
 * 3. Metadata: filename, size, chunks count
 * 4. Actions: Delete document
 * 
 * Data flow:
 * ----------
 * 1. UploadContainer fetch documents từ API
 * 2. Pass documents array xuống component này
 * 3. Component render list với cards
 * 4. User click delete → callback lên parent
 * 5. Parent call API delete → update state → re-render
 * 
 * Status badges:
 * --------------
 * - "completed" (green): Document đã embed xong, ready for RAG
 * - "processing" (yellow): Đang extract/embed
 * - "failed" (red): Có lỗi xảy ra
 * 
 * Educational tooltips:
 * --------------------
 * - Mỗi card có explanation về embeddings
 * - Giúp user hiểu "chunks" và "vectors" là gì
 * - Learning by seeing real data
 */

'use client';

import React from 'react';
import { FileText, Trash2, CheckCircle, Clock, XCircle, Package } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Document } from './upload-container';

interface DocumentListProps {
    documents: Document[];
    onDelete?: (documentId: string) => void | Promise<void>;
}

/**
 * Format file size để dễ đọc
 * LEARNING: 1 KB = 1024 bytes, 1 MB = 1024 KB
 */
function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Format thời gian relative (e.g., "2 minutes ago")
 */
function formatRelativeTime(date: Date): string {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
}

export function DocumentList({ documents, onDelete }: DocumentListProps) {
    if (documents.length === 0) {
        return (
            <Card className="p-12 bg-gray-900/30 border-gray-800">
                <div className="text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gray-800/50 flex items-center justify-center">
                        <FileText className="w-8 h-8 text-gray-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-400">No documents yet</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Upload your first document to get started with RAG
                        </p>
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-100">
                    Your Documents ({documents.length})
                </h2>
            </div>

            <div className="grid gap-4">
                {documents.map((doc) => (
                    <Card key={doc.id} className="p-4 bg-gray-900/50 border-gray-800 hover:bg-gray-900/70 transition-colors">
                        <div className="flex items-start gap-4">
                            {/* File Icon */}
                            <div className="shrink-0">
                                <div className={cn(
                                    'w-12 h-12 rounded-lg flex items-center justify-center',
                                    doc.status === 'completed' && 'bg-green-600/20',
                                    doc.status === 'processing' && 'bg-yellow-600/20',
                                    doc.status === 'failed' && 'bg-red-600/20'
                                )}>
                                    <FileText className={cn(
                                        'w-6 h-6',
                                        doc.status === 'completed' && 'text-green-400',
                                        doc.status === 'processing' && 'text-yellow-400',
                                        doc.status === 'failed' && 'text-red-400'
                                    )} />
                                </div>
                            </div>

                            {/* Document Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-medium text-gray-100 truncate">
                                            {doc.filename}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {formatFileSize(doc.fileSize)} • {formatRelativeTime(doc.uploadedAt)}
                                        </p>
                                    </div>

                                    {/* Status Badge */}
                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0',
                                            doc.status === 'completed' && 'bg-green-950/40 text-green-400 border-green-800/50',
                                            doc.status === 'processing' && 'bg-yellow-950/40 text-yellow-400 border-yellow-800/50',
                                            doc.status === 'failed' && 'bg-red-950/40 text-red-400 border-red-800/50'
                                        )}
                                    >
                                        {doc.status === 'completed' && (
                                            <>
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Ready
                                            </>
                                        )}
                                        {doc.status === 'processing' && (
                                            <>
                                                <Clock className="w-3 h-3 mr-1 animate-spin" />
                                                Processing
                                            </>
                                        )}
                                        {doc.status === 'failed' && (
                                            <>
                                                <XCircle className="w-3 h-3 mr-1" />
                                                Failed
                                            </>
                                        )}
                                    </Badge>
                                </div>

                                {/* Metadata */}
                                <div className="flex items-center gap-4 text-xs text-gray-400">
                                    <div className="flex items-center gap-1">
                                        <Package className="w-3 h-3" />
                                        <span>{doc.chunks} chunks</span>
                                    </div>
                                    {doc.status === 'completed' && (
                                        <div className="flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            <span>Embedded & indexed</span>
                                        </div>
                                    )}
                                </div>

                                {/* Explanation for learning */}
                                {doc.status === 'completed' && (
                                    <div className="mt-2 p-2 bg-blue-950/20 border border-blue-800/30 rounded text-xs text-blue-200/80">
                                        <strong>📊 Embedding Info:</strong> This document was split into {doc.chunks} chunks.
                                        Each chunk is converted to a 768-dimensional vector using Gemini text-embedding-004.
                                        These vectors enable semantic search - finding relevant info based on meaning, not just keywords!
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="shrink-0">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
                                    onClick={() => onDelete && onDelete(doc.id)}
                                    title="Delete document and all embeddings"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
