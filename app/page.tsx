/**
 * Root page - Landing page with navigation
 */

'use client';

import Link from 'next/link';
import { MessageSquare, Upload, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-linear-to-br from-blue-500 to-purple-600 mb-4">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-100">
            60Days RAG Learning
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Learn Retrieval-Augmented Generation with Gemini AI, Vector Embeddings, and Document Processing
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid sm:grid-cols-2 gap-6 mt-12">
          {/* Chat Card */}
          <Link href="/chat" className="group">
            <Card className="p-6 bg-gray-900/50 border-gray-800 hover:border-blue-500/50 hover:bg-gray-900/80 transition-all cursor-pointer h-full">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 flex items-center justify-center group-hover:bg-blue-600/30 transition-colors">
                  <MessageSquare className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-100 mb-2">
                    Chat with AI
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Experience Gemini 2.5 with Thinking Mode. See the AI's reasoning process in real-time.
                  </p>
                </div>
                <div className="flex items-center text-blue-400 text-sm font-medium">
                  Start chatting
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Card>
          </Link>

          {/* Upload Card */}
          <Link href="/upload" className="group">
            <Card className="p-6 bg-gray-900/50 border-gray-800 hover:border-purple-500/50 hover:bg-gray-900/80 transition-all cursor-pointer h-full">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:bg-purple-600/30 transition-colors">
                  <Upload className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-100 mb-2">
                    Upload Documents
                  </h3>
                  <p className="text-gray-400 text-sm">
                    Upload PDF or DOCX files. Learn about embeddings and vector search for RAG.
                  </p>
                </div>
                <div className="flex items-center text-purple-400 text-sm font-medium">
                  Upload & embed
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* Info Footer */}
        <div className="text-center text-sm text-gray-500 pt-8 border-t border-gray-800">
          <p>Built with Next.js 15, FastAPI, Gemini AI & ChromaDB</p>
        </div>
      </div>
    </div>
  );
}
