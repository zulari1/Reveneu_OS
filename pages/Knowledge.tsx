
import React, { useState, useEffect } from 'react';
import { Database, FileText, RefreshCw, Upload, Search, CheckCircle, AlertCircle, Clock, File } from 'lucide-react';
import { getKnowledgeDocuments } from '../services/api';
import { KnowledgeDocument } from '../types';

const Knowledge: React.FC = () => {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    getKnowledgeDocuments().then(data => {
        setDocuments(data);
        setLoading(false);
    });
  }, []);

  const handleSync = () => {
      setSyncing(true);
      // Simulate sync delay, then re-fetch
      setTimeout(() => {
          getKnowledgeDocuments().then(data => {
            setDocuments(data);
            setSyncing(false);
          });
      }, 2000);
  };

  const DRIVE_FOLDER_URL = "https://drive.google.com/drive/u/3/folders/1vFJrmCrE0UdFC6VW6gQBqDc20bBg5tlJ";

  const totalStorage = documents.reduce((acc, doc) => acc + doc.size, 0).toFixed(1);
  const filteredDocs = documents.filter(doc => doc.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const getStatusBadge = (status: string) => {
      const s = status.toLowerCase();
      if (s === 'completed' || s === 'synced') {
          return <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full"><CheckCircle size={10} /> Synced</span>;
      }
      if (s === 'failed') {
          return <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded-full"><AlertCircle size={10} /> Failed</span>;
      }
      return <span className="inline-flex items-center gap-1 text-xs font-medium text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30 px-2 py-1 rounded-full"><Clock size={10} /> {status}</span>;
  };

  const getFileIcon = (type: string) => {
      const t = type.toLowerCase();
      if (t.includes('pdf')) return <FileText size={18} className="text-red-500" />;
      if (t.includes('doc')) return <FileText size={18} className="text-blue-500" />;
      if (t.includes('sheet') || t.includes('xls') || t.includes('csv')) return <FileText size={18} className="text-green-500" />;
      return <File size={18} className="text-gray-400" />;
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Knowledge Base</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Manage the documents your AI uses for RAG context.</p>
            </div>
            <button 
                onClick={handleSync}
                disabled={syncing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-70 shadow-sm"
            >
                <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Syncing...' : 'Sync Now'}
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="flex flex-col items-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-750 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer group">
                    <div className="p-4 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full mb-4 group-hover:scale-110 transition-transform">
                        <Upload size={24} />
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Google Drive Integration</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-4">
                        Upload files to your connected Drive folder to automatically sync them.
                    </p>
                    <a 
                        href={DRIVE_FOLDER_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 dark:text-blue-400 font-medium text-sm hover:underline block"
                    >
                        Open Google Drive Folder
                    </a>
                </div>
                
                <div className="mt-6 space-y-4">
                    <div className="flex justify-between items-center text-sm">
                         <span className="text-gray-500 dark:text-gray-400">Storage Used</span>
                         <span className="font-medium text-gray-900 dark:text-white">{totalStorage} MB / 5 GB</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                         <div className="bg-green-500 h-2 rounded-full" style={{width: `${Math.min((parseFloat(totalStorage) / 5000) * 100, 100)}%`}}></div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                         <span className="text-gray-500 dark:text-gray-400">Total Documents</span>
                         <span className="font-medium text-gray-900 dark:text-white">{documents.length} files</span>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h3 className="font-bold text-gray-900 dark:text-white">Synced Documents</h3>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search files..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-750 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase sticky top-0">
                            <tr>
                                <th className="px-6 py-3">File Name</th>
                                <th className="px-6 py-3">Size</th>
                                <th className="px-6 py-3">Upload Date</th>
                                <th className="px-6 py-3 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {loading ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-400">Loading documents...</td></tr>
                            ) : filteredDocs.length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-400">No documents found.</td></tr>
                            ) : (
                                filteredDocs.map((doc) => (
                                    <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {getFileIcon(doc.type)}
                                                <div>
                                                    <a href={doc.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                                        {doc.name}
                                                    </a>
                                                    <p className="text-xs text-gray-400">{doc.notes || doc.type}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{doc.size} MB</td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{doc.date}</td>
                                        <td className="px-6 py-4 text-right">
                                            {getStatusBadge(doc.status)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Knowledge;
