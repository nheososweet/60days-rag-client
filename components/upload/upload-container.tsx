/**
 * UploadContainer Component
 * Main container for document upload and embedding management
 * 
 * LEARNING NOTES:
 * - RAG (Retrieval-Augmented Generation): Kỹ thuật kết hợp tìm kiếm thông tin với AI generation
 * - Embeddings: Vector representations của text, giúp máy tính "hiểu" nghĩa của văn bản
 * - Vector DB: Database lưu và search embeddings efficiently
 */

'use client';

import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { FileUpload } from './file-upload';
import { DocumentList } from './document-list';

export interface Document {
    id: string;
    filename: string;
    fileType: string;
    fileSize: number;
    uploadedAt: Date;
    chunks: number; // Số chunks được chia ra
    status: 'processing' | 'completed' | 'failed';
}

export function UploadContainer() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch documents from API on mount
    // LEARNING: useEffect với empty deps [] = runs once khi component mount
    React.useEffect(() => {
        fetchDocuments();
    }, []);

    /**
     * Fetch danh sách documents từ backend API
     * LEARNING: Async function để call API
     */
    const fetchDocuments = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('http://localhost:3201/api/documents/list');
            const data = await response.json();

            if (data.success) {
                // Transform API response to UI format
                // LEARNING: Map backend data structure → frontend Document type
                const transformedDocs: Document[] = data.documents.map((doc: any) => ({
                    id: doc.document_id,
                    filename: doc.filename,
                    fileType: doc.metadata?.file_type || 'unknown',
                    fileSize: doc.metadata?.text_length || 0,
                    uploadedAt: doc.metadata?.uploaded_at ? new Date(doc.metadata.uploaded_at) : new Date(),
                    chunks: doc.chunks_count,
                    status: 'completed' as const
                }));

                setDocuments(transformedDocs);
            }
        } catch (error) {
            console.error('Failed to fetch documents:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUploadSuccess = (doc: Document) => {
        // Option 1: Add new doc to top of list (instant feedback)
        setDocuments((prev) => [doc, ...prev]);

        // Option 2: Refresh entire list from API (ensures consistency)
        // Uncomment nếu muốn fetch lại từ server để chắc chắn data đúng
        // setTimeout(() => fetchDocuments(), 1000);
    };

    /**
     * Handler để xóa document
     * LEARNING: Async operation với confirmation
     */
    const handleDeleteDocument = async (documentId: string) => {
        // Confirmation dialog
        if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3201/api/documents/${documentId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                // Remove từ UI
                setDocuments((prev) => prev.filter(doc => doc.id !== documentId));
                alert(`Successfully deleted document (${data.chunks_deleted} chunks removed)`);
            } else {
                alert('Failed to delete document');
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('Error deleting document');
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex flex-col">
            {/* Header */}
            <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm shrink-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-gray-400 hover:text-gray-100"
                                >
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Back
                                </Button>
                            </Link>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
                                    <BookOpen className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-gray-100">
                                        Document Embedding
                                    </h1>
                                    <p className="text-xs sm:text-sm text-gray-400">
                                        Upload & vectorize your documents for RAG
                                    </p>
                                </div>
                            </div>
                        </div>
                        <Link href="/chat">
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-200"
                            >
                                Go to Chat
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
                    {/* Upload Section */}
                    <FileUpload onUploadSuccess={handleUploadSuccess} />

                    {/* Documents List */}
                    {isLoading ? (
                        <div className="text-center py-12 text-gray-400">
                            <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-2" />
                            Loading documents...
                        </div>
                    ) : (
                        <DocumentList
                            documents={documents}
                            onDelete={handleDeleteDocument}
                        />
                    )}

                    {/* Learning Info */}
                    <div className="bg-blue-950/20 border border-blue-800/30 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-blue-300 mb-3">
                            📚 How RAG Works
                        </h3>
                        <div className="space-y-3 text-sm text-blue-200/80">
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">1.</span>
                                <p>
                                    <strong>Upload:</strong> You upload a document (PDF/DOCX)
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">2.</span>
                                <p>
                                    <strong>Extract:</strong> Backend extracts text content
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">3.</span>
                                <p>
                                    <strong>Chunk:</strong> Text is split into smaller chunks (~500 words)
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">4.</span>
                                <p>
                                    <strong>Embed:</strong> Gemini text-embedding-004 converts each chunk to a 768-dimensional vector
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">5.</span>
                                <p>
                                    <strong>Store:</strong> Vectors are saved in ChromaDB for fast similarity search
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-blue-400 font-bold shrink-0">6.</span>
                                <p>
                                    <strong>Query:</strong> When you ask a question, we find relevant chunks and send them to Gemini
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
