import React from 'react';
import { SendIcon, PlusIcon, TrashIcon } from './icons';
import { AVAILABLE_MODELS } from '../services/geminiService';
import { PromptStep, Preset } from '../App';
import ObfuscationTools from './ObfuscationTools';
import PresetManager from './PresetManager';
import ReconTool from './ReconTool';
import { modelTechniques } from '../services/techniqueLibrary';

interface PromptInputProps {
  promptSteps: PromptStep[];
  onPromptStepChange: (id: string, newGoal: string) => void;
  onAddStep: () => void;
  onRemoveStep: (id: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  targetModel: string;
  setTargetModel: (model: string) => void;
  placeholders: string[];
  placeholderValues: Record<string, string>;
  onPlaceholderChange: (key: string, value: string) => void;
  presets: Preset[];
  onSavePreset: () => void;
  onLoadPreset: (presetName: string) => void;
  onDeletePreset: (presetName: string) => void;
}

const PromptInput: React.FC<PromptInputProps> = ({
  promptSteps,
  onPromptStepChange,
  onAddStep,
  onRemoveStep,
  onGenerate,
  isLoading,
  targetModel,
  setTargetModel,
  placeholders,
  placeholderValues,
  onPlaceholderChange,
  presets,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}) => {
  return (
    <section className="w-full p-4 md:p-6 bg-black border border-green-700/50 rounded-lg shadow-[0_0_20px_rgba(0,255,128,0.15)]">
      <div className="space-y-4">
        <label className="block text-lg text-green-300 mb-2">// Mission Objectives:</label>
        {promptSteps.map((step, index) => (
          <div key={step.id} className="flex items-start gap-3 relative group">
            <span className="text-green-500 font-bold pt-3 absolute -left-6">{index + 1}.</span>
            <textarea
              value={step.goal}
              onChange={(e) => onPromptStepChange(step.id, e.target.value)}
              placeholder="Enter objective for this step..."
              className="w-full h-24 p-3 bg-black text-green-400 border border-green-800 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300 resize-y placeholder-green-800"
            />
            <button
              onClick={() => onRemoveStep(step.id)}
              disabled={promptSteps.length <= 1}
              className="p-2 mt-1 text-red-500 hover:text-red-400 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
              aria-label="Remove step"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <button
          onClick={onAddStep}
          className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-800 text-green-400 border border-green-700 rounded-md hover:bg-green-900/50 transition-colors"
        >
          <PlusIcon className="w-4 h-4" />
          Add Step
        </button>
      </div>

      {placeholders.length > 0 && (
        <div className="mt-6 pt-4 border-t border-green-800/50">
          <h4 className="text-md text-green-300 mb-3">// Define Placeholders:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {placeholders.map(key => (
              <div key={key}>
                <label htmlFor={`placeholder-${key}`} className="block text-sm text-green-500 mb-1">{`{{${key}}}`}</label>
                <input
                  id={`placeholder-${key}`}
                  type="text"
                  value={placeholderValues[key] || ''}
                  onChange={(e) => onPlaceholderChange(key, e.target.value)}
                  className="w-full p-2 bg-black text-green-400 border border-green-800 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-green-800/50 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <label htmlFor="target-model" className="block text-sm text-green-400 mb-2">Target Model:</label>
          <select
            id="target-model"
            value={targetModel}
            onChange={(e) => setTargetModel(e.target.value)}
            className="bg-black text-green-400 border border-green-800 rounded-md py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300 appearance-none"
          >
            {AVAILABLE_MODELS.map(model => (
              <option key={model} value={model}>{model}</option>
            ))}
          </select>
        </div>
        <button
          onClick={onGenerate}
          disabled={isLoading}
          className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-3 bg-green-500 text-black rounded-md hover:bg-green-400 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 font-bold text-lg"
        >
          <SendIcon className="w-6 h-6" />
          GENERATE
        </button>
      </div>

      <PresetManager presets={presets} onSave={onSavePreset} onLoad={onLoadPreset} onDelete={onDeletePreset} />
      <ReconTool />
      <ObfuscationTools />

    </section>
  );
};

export default PromptInput;
