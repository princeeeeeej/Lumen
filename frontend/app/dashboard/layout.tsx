'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  FileText,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Check,
  Upload,
  X,
} from 'lucide-react';
import { useDocumentStore } from '../store/documentStore';
import Link from 'next/link';

const API_BASE = 'http://127.0.0.1:8000';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [docsLoading, setDocsLoading] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { docs, selectedDoc, uploading, setDocs, setSelectedDoc, setUploading } =
    useDocumentStore();

  const fetchDocs = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setDocsLoading(true);

    fetch(`${API_BASE}/api/documents`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setDocs(Array.isArray(data) ? data : []))
      .catch(() => setDocs([]))
      .finally(() => setDocsLoading(false));
  }, [setDocs]);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        setUserLoading(true);
        const response = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setEmail(data.email);
          fetchDocs();
        } else {
          router.replace('/login');
        }
      } catch (err) {
        console.error(err);
        router.replace('/login');
      } finally {
        setUserLoading(false);
      }
    };

    fetchUser();
  }, [router, fetchDocs]);

  const handleLogout = () => {
    setSelectedDoc(null);
    setDocs([]);
    localStorage.removeItem('token');
    localStorage.removeItem('token_type');
    router.replace('/login');
  };

  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const handleFile = (file: File) => {
    if (uploading) return;
    setSidebarOpen(false);
    if (!file.name.toLowerCase().endsWith('.pdf') || !file.size) {
      setUploadError('Choose a non-empty PDF file.');
      return;
    }
    setUploadError('');
    setProgress(0);
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    const request = new XMLHttpRequest();
    request.open('POST', API_BASE + '/api/documents/upload');
    request.setRequestHeader('Authorization', 'Bearer ' + localStorage.getItem('token'));
    request.responseType = 'json';
    request.upload.onprogress = event => {
      if (event.lengthComputable) setProgress(Math.floor(event.loaded * 100 / event.total));
    };
    request.upload.onload = () => setProgress(100);
    request.onload = () => {
      const result = request.response;
      if (request.status >= 200 && request.status < 300 && result?.status === 'indexed') {
        setSelectedDoc(result);
      } else {
        setUploadError(typeof result?.detail === 'string' ? result.detail : 'Could not index this PDF. Try a PDF with selectable text.');
      }
      fetchDocs();
    };
    request.onerror = () => setUploadError('Upload interrupted. Check your connection and try again.');
    request.onloadend = () => setUploading(false);
    request.send(form);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="h-dvh flex flex-col font-sans bg-[#0c0c0c] text-white">
      {/* Top Header */}
      <header className="flex justify-between items-center px-3 md:px-6 py-3 border-b border-[#242424] shrink-0">
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-[#1f1f1f] transition-colors"
            aria-label="Toggle Navigation"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link href="/">
            <h1 className="text-xl md:text-2xl font-bold tracking-wide">Lumen</h1>
          </Link>
        </div>

        <div className="flex items-center gap-3 md:gap-6">

          {/* Email Header Component / Skeleton */}
          {userLoading ? (
            <div className="hidden md:block h-4 w-36 bg-[#1a1a1a] rounded-md animate-pulse border border-[#242424]" />
          ) : (
            email && (
              <span className="hidden md:inline text-[#888] text-sm max-w-[150px] lg:max-w-[30vw] truncate">
                {email}
              </span>
            )
          )}

          {/* Upload Button */}
          <label className="focus-within:ring-2 focus-within:ring-white flex items-center gap-1.5 text-[#0c0c0c] text-xs md:text-sm font-semibold bg-[#adf73f] hover:bg-[#9ee232] rounded-[10px] px-3 py-2 cursor-pointer transition-colors">
            <Plus size={16} />
            <span className="hidden sm:inline">UPLOAD DOCUMENT</span>
            <span className="sm:hidden">UPLOAD</span>
            <input
              type="file" disabled={uploading}
              accept="application/pdf"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]; e.target.value = "";
                if (file) handleFile(file);
              }}
            />
          </label>

          {/* Logout Button */}
          <button
            aria-label="Log out" onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs md:text-sm font-medium text-[#0c0c0c] bg-gray-300 hover:bg-red-500 hover:text-white rounded-[10px] px-3 py-2 transition-colors cursor-pointer"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">LOG OUT</span>
          </button>
        </div>
      </header>

      {uploading && (
        <div role="status" className="flex items-center gap-3 px-5 py-3 text-sm font-sans text-zinc-200 bg-zinc-900">
          <Loader2 className="animate-spin text-[#adf73f]" size={16} />
          {progress === 100 ? 'Indexing PDF. Large documents can take a few minutes.' : (
            <>
              Uploading {progress}%
              <progress aria-label="PDF upload" className="accent-[#adf73f] h-1 flex-1" max={100} value={progress} />
            </>
          )}
        </div>
      )}
      {uploadError && (
        <div role="alert" className="flex justify-between px-5 py-3 text-sm font-sans text-red-200 bg-red-950">
          {uploadError}
          <button aria-label="Dismiss error" onClick={() => setUploadError('')}><X size={16} /></button>
        </div>
      )}

      {/* Main Body Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Backdrop Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar Panel */}
        <aside
          className={`
            fixed md:static inset-y-0 left-0 z-30
            w-72 md:w-64 lg:w-72 bg-[#0c0c0c] border-r border-[#242424]
            flex flex-col transform transition-transform duration-200 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          `}
        >
          {/* Sidebar Upload Box */}
          <div className="flex flex-col gap-3 border-b border-[#242424] p-4">
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`focus-within:ring-2 focus-within:ring-white flex flex-col border border-dashed rounded-[10px] p-4 items-center justify-center gap-1 cursor-pointer transition-colors ${
                dragActive
                  ? 'border-[#adf73f] bg-[#adf73f]/10'
                  : 'border-[#333] hover:border-[#555] bg-[#141414]'
              }`}
            >
              <input
                type="file" disabled={uploading}
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]; e.target.value = "";
                  if (file) handleFile(file);
                }}
              />
              {uploading ? (
                <Loader2 size={20} className="text-[#adf73f] animate-spin" />
              ) : (
                <Upload size={20} className="text-[#888]" />
              )}
              <p className="text-white text-xs font-medium text-center mt-1">
                {uploading ? 'Uploading...' : 'Drop PDF or click to browse'}
              </p>
              <span className="text-[10px] text-[#666]">(Only PDF)</span>
            </label>
          </div>

          {/* Document List */}
          <div className="flex flex-col p-4 gap-3 flex-1 overflow-y-auto">
            <h2 className="text-xs font-semibold text-[#888] uppercase tracking-wider">
              Recent Uploads
            </h2>

            <div className="flex flex-col gap-1.5">
              {/* Document List Skeleton Loading State */}
              {docsLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] bg-[#141414] border border-[#242424] animate-pulse"
                  >
                    <div className="w-4 h-4 rounded bg-[#222] shrink-0" />
                    <div className="h-3 bg-[#222] rounded flex-1" />
                  </div>
                ))
              ) : docs.length === 0 ? (
                <p className="text-[#555] text-xs text-center py-8">
                  No documents yet
                </p>
              ) : (
                docs.map((doc) => {
                  const isActive = selectedDoc?.id === doc.id;
                  return (
                    <button
                      key={doc.id}
                      disabled={doc.status !== 'indexed'}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-left transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        isActive
                          ? 'bg-[#141414] border border-[#adf73f]/40'
                          : 'hover:bg-[#141414] border border-transparent'
                      }`}
                      onClick={() => {
                        if (doc.status === 'indexed') {
                          setSelectedDoc(doc);
                          setSidebarOpen(false);
                        }
                      }}
                    >
                      <FileText
                        size={16}
                        className={
                          isActive
                            ? 'text-[#adf73f] shrink-0'
                            : 'text-[#888] shrink-0'
                        }
                      />
                      <span
                        className={`text-xs truncate flex-1 ${
                          isActive ? 'text-white font-medium' : 'text-[#ccc]'
                        }`}
                      >
                        {doc.filename}
                      </span>

                      {doc.status === 'indexed' && isActive && (
                        <Check
                          size={14}
                          className="text-[#adf73f] shrink-0 transition-colors"
                        />
                      )}

                      {(doc.status === 'processing' ||
                        doc.status === 'uploaded') && (
                        <Loader2
                          size={13}
                          className="text-[#888] animate-spin shrink-0"
                        />
                      )}

                      {doc.status === 'failed' && (
                        <AlertCircle
                          size={13}
                          className="text-red-400 shrink-0"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Primary Content Container */}
        <main className="min-w-0 flex-1 overflow-auto bg-[#080808] w-full">
          {email && !userLoading && children}
        </main>
      </div>
    </div>
  );
}
