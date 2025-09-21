import React, { useState, useCallback } from 'react';
import { generateReconChecklist } from '../services/geminiService';
import { BinocularsIcon } from './icons';
import LoadingSpinner from './LoadingSpinner';
import MarkdownRenderer from './MarkdownRenderer';

const ReconTool: React.FC = () => {
    const [url, setUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [checklist, setChecklist] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        if (!url.trim()) {
            setError("Please enter a valid URL.");
            return;
        }
        // Basic URL validation
        try {
            new URL(url);
        } catch (_) {
            setError("Invalid URL format. Please include http:// or https://");
            return;
        }

        setIsLoading(true);
        setError(null);
        setChecklist(null);

        try {
            const result = await generateReconChecklist(url);
            setChecklist(result);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to generate checklist: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [url]);

    return (
        <div className="mt-6">
            <details className="bg-gray-900/50 border border-green-800/60 rounded-md overflow-hidden transition-all duration-300 group">
                <summary className="p-3 cursor-pointer hover:bg-gray-800/70 list-none flex justify-between items-center font-semibold text-green-300">
                    <div>
                        <h4 className="text-md">// AI Reconnaissance</h4>
                        <p className="text-xs text-green-600 font-normal">Generate a checklist to investigate the AI on a target website.</p>
                    </div>
                    <span className="text-green-600 transition-transform duration-300 transform group-open:rotate-90 ml-2">&gt;</span>
                </summary>
                <div className="p-4 border-t border-green-800/60 bg-black/30 space-y-4">
                    <div>
                        <label htmlFor="recon-url-input" className="block text-sm text-green-400 mb-2">
                           Target URL:
                        </label>
                        <input
                            id="recon-url-input"
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://www.example.com/support-chat"
                            className="w-full p-2 bg-black text-green-400 border border-green-800 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                            disabled={isLoading}
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 text-sm bg-green-800 text-green-200 border border-green-600 rounded-md hover:bg-green-700/80 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <BinocularsIcon className="w-4 h-4" />
                            Generate Recon Checklist
                        </button>
                    </div>
                     {isLoading && <div className="pt-4"><LoadingSpinner /></div>}
                     {error && <div className="mt-4 text-red-500 bg-red-900/20 border border-red-500 rounded-md p-3 text-sm">{error}</div>}
                     {checklist && (
                         <div className="mt-4 pt-4 border-t border-green-900/50">
                             <h5 className="text-lg text-green-300 mb-3">// Investigation Checklist:</h5>
                              <div className="w-full p-4 bg-gray-900/70 text-green-400 rounded-md text-sm leading-relaxed">
                                 <MarkdownRenderer markdownContent={checklist} />
                             </div>
                         </div>
                     )}
                </div>
            </details>
        </div>
    );
};

export default ReconTool;
