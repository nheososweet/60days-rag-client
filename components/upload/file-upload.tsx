/**
 * FileUpload Component
 * Drag & drop interface for uploading PDF and DOCX files
 * 
 * LEARNING NOTES:
 * - File validation: Kiểm tra file type và size trước khi upload
 * - FormData: Cách gửi file qua HTTP (multipart/form-data)
 * - Progress tracking: Theo dõi tiến trình upload và processing
 */

'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Document } from './upload-container';

interface FileUploadProps {
    onUploadSuccess: (doc: Document) => void;
}

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{
        filename: string;
        status: 'uploading' | 'processing' | 'embedding' | 'completed' | 'error';
        message: string;
    } | null>(null);

    /**
     * Handle file drop/select
     * LEARNING: useCallback để tránh re-create function mỗi render
     */
    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0]; // Chỉ xử lý 1 file tại 1 thời điểm

        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File quá lớn! Vui lòng chọn file dưới 10MB');
            return;
        }

        setUploading(true);
        setUploadProgress({
            filename: file.name,
            status: 'uploading',
            message: 'Uploading file...',
        });

        try {
            /**
             * Bước 1: Upload file lên server
             * LEARNING: FormData là cách standard để gửi file qua HTTP
             */
            const formData = new FormData();
            formData.append('file', file);

            setUploadProgress((prev) => prev ? { ...prev, status: 'uploading', message: 'Uploading to server...' } : null);

            const uploadResponse = await fetch('http://localhost:3201/api/documents/upload', {
                method: 'POST',
                body: formData,
            });

            if (!uploadResponse.ok) {
                throw new Error('Upload failed');
            }

            const uploadData = await uploadResponse.json();
            console.log('Upload response:', uploadData);

            /**
             * Bước 2: Extract text từ file
             * LEARNING: PDF/DOCX cần libraries đặc biệt để extract text
             */
            setUploadProgress((prev) => prev ? { ...prev, status: 'processing', message: 'Extracting text...' } : null);

            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing

            /**
             * Bước 3: Embedding text chunks
             * LEARNING: Gemini text-embedding-004 converts text → 768d vectors
             * Vector này capture semantic meaning của text
             */
            setUploadProgress((prev) => prev ? { ...prev, status: 'embedding', message: 'Creating embeddings with Gemini...' } : null);

            const embedResponse = await fetch('http://localhost:3201/api/documents/embed', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    document_id: uploadData.document_id,
                    filename: file.name,
                }),
            });

            if (!embedResponse.ok) {
                throw new Error('Embedding failed');
            }

            const embedData = await embedResponse.json();
            console.log('Embed response:', embedData);

            /**
             * Bước 4: Hoàn thành - cập nhật UI
             */
            setUploadProgress((prev) => prev ? { ...prev, status: 'completed', message: 'Completed!' } : null);

            // Tạo document object để hiển thị trong list
            const newDoc: Document = {
                id: uploadData.document_id,
                filename: file.name,
                fileType: file.type,
                fileSize: file.size,
                uploadedAt: new Date(),
                chunks: embedData.chunks_count || 0,
                status: 'completed',
            };

            onUploadSuccess(newDoc);

            // Reset sau 2 giây
            setTimeout(() => {
                setUploadProgress(null);
                setUploading(false);
            }, 2000);

        } catch (error) {
            console.error('Upload error:', error);
            setUploadProgress((prev) => prev ? {
                ...prev,
                status: 'error',
                message: error instanceof Error ? error.message : 'Upload failed',
            } : null);
            setUploading(false);
        }
    }, [onUploadSuccess]);

    /**
     * LEARNING: useDropzone hook từ react-dropzone
     * Tự động xử lý drag & drop, file validation, accessibility
     */
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
        },
        maxFiles: 1,
        disabled: uploading,
    });

    return (
        <Card className="p-6 bg-gray-900/50 border-gray-800">
            {/* Upload Area */}
            <div
                {...getRootProps()}
                className={cn(
                    'border-2 border-dashed rounded-xl p-12 transition-all cursor-pointer',
                    isDragActive
                        ? 'border-purple-500 bg-purple-500/10'
                        : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50',
                    uploading && 'cursor-not-allowed opacity-60'
                )}
            >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center justify-center text-center space-y-4">
                    {!uploadProgress ? (
                        <>
                            <div className="w-16 h-16 rounded-full bg-purple-600/20 flex items-center justify-center">
                                <Upload className="w-8 h-8 text-purple-400" />
                            </div>
                            <div>
                                <p className="text-lg font-medium text-gray-200">
                                    {isDragActive ? 'Drop file here' : 'Drag & drop your document'}
                                </p>
                                <p className="text-sm text-gray-400 mt-1">
                                    or click to browse
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <FileText className="w-4 h-4" />
                                <span>Supported: PDF, DOCX (max 10MB)</span>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Upload Progress Display */}
                            <div className="w-16 h-16 rounded-full bg-purple-600/20 flex items-center justify-center">
                                {uploadProgress.status === 'completed' ? (
                                    <CheckCircle2 className="w-8 h-8 text-green-400" />
                                ) : uploadProgress.status === 'error' ? (
                                    <AlertCircle className="w-8 h-8 text-red-400" />
                                ) : (
                                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                                )}
                            </div>
                            <div className="space-y-2">
                                <p className="text-lg font-medium text-gray-200">
                                    {uploadProgress.filename}
                                </p>
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        'px-3 py-1 rounded-full text-xs font-medium',
                                        uploadProgress.status === 'uploading' && 'bg-blue-600/20 text-blue-400',
                                        uploadProgress.status === 'processing' && 'bg-yellow-600/20 text-yellow-400',
                                        uploadProgress.status === 'embedding' && 'bg-purple-600/20 text-purple-400',
                                        uploadProgress.status === 'completed' && 'bg-green-600/20 text-green-400',
                                        uploadProgress.status === 'error' && 'bg-red-600/20 text-red-400'
                                    )}>
                                        {uploadProgress.message}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Info Text */}
            <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
                <p className="text-xs text-gray-400">
                    <strong className="text-gray-300">💡 Tip:</strong> Your documents will be split into chunks,
                    embedded using Gemini's text-embedding-004 model (768 dimensions), and stored in ChromaDB
                    for semantic search. This enables accurate RAG responses.
                </p>
            </div>
        </Card>
    );
}
