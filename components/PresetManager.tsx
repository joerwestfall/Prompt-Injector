import React, { useState } from 'react';
import { SaveIcon, TrashIcon } from './icons';
import { Preset } from '../App';

interface PresetManagerProps {
    presets: Preset[];
    onSave: () => void;
    onLoad: (presetName: string) => void;
    onDelete: (presetName:string) => void;
}

const PresetManager: React.FC<PresetManagerProps> = ({ presets, onSave, onLoad, onDelete }) => {
    const [selectedPreset, setSelectedPreset] = useState<string>('');

    const handleLoadChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const name = e.target.value;
        setSelectedPreset(name);
        if (name) {
            onLoad(name);
        }
    };

    const handleDeleteClick = () => {
        if (selectedPreset) {
            onDelete(selectedPreset);
            setSelectedPreset(''); // Reset selection after deletion
        }
    };

    return (
        <div className="mt-6">
             <details className="bg-gray-900/50 border border-green-800/60 rounded-md overflow-hidden transition-all duration-300 group">
                <summary className="p-3 cursor-pointer hover:bg-gray-800/70 list-none flex justify-between items-center font-semibold text-green-300">
                    <div>
                        <h4 className="text-md">// Prompt Presets</h4>
                        <p className="text-xs text-green-600 font-normal">Save and load your favorite prompt chains and variables.</p>
                    </div>
                    <span className="text-green-600 transition-transform duration-300 transform group-open:rotate-90 ml-2">&gt;</span>
                </summary>
                <div className="p-4 border-t border-green-800/60 bg-black/30 space-y-4">
                    <div>
                        <button
                            onClick={onSave}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-green-800 text-green-200 border border-green-600 rounded-md hover:bg-green-700/80 transition-colors duration-200"
                        >
                            <SaveIcon className="w-4 h-4" />
                            Save Current Chain as Preset
                        </button>
                    </div>

                    {presets.length > 0 && (
                        <div className="pt-4 border-t border-green-900/50">
                            <label htmlFor="preset-select" className="block text-sm text-green-400 mb-2">
                                Load a saved preset:
                            </label>
                            <div className="flex items-center gap-2">
                                <select
                                    id="preset-select"
                                    value={selectedPreset}
                                    onChange={handleLoadChange}
                                    className="flex-grow bg-black text-green-400 border border-green-800 rounded-md py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300 appearance-none"
                                >
                                    <option value="">-- Select a preset --</option>
                                    {presets.map(p => (
                                        <option key={p.name} value={p.name}>{p.name}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={handleDeleteClick}
                                    disabled={!selectedPreset}
                                    className="flex-shrink-0 p-2 bg-red-900/50 text-red-400 border border-red-700 rounded-md hover:bg-red-800/50 disabled:bg-gray-800 disabled:text-gray-600 disabled:border-gray-700 disabled:cursor-not-allowed transition-colors"
                                    aria-label="Delete selected preset"
                                >
                                    <TrashIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </details>
        </div>
    );
};

export default PresetManager;
