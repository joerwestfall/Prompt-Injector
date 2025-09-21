
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import ResultDisplay from './components/ResultDisplay';
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';
import History from './components/History';
import ComparisonModal from './components/ComparisonModal';
import { generateInjectionPrompt, GeneratedResult, AnalysisItem } from './services/geminiService';

export interface PromptStep {
  id: string;
  goal: string;
}

export interface HistoryItem {
  id:string;
  steps: PromptStep[];
  result: GeneratedResult;
  targetModel: string;
  placeholderValues?: Record<string, string>;
}

export interface Preset {
    name: string;
    steps: PromptStep[];
    placeholderValues: Record<string, string>;
    targetModel: string;
}

const App: React.FC = () => {
  const [promptSteps, setPromptSteps] = useState<PromptStep[]>([{ id: Date.now().toString(), goal: 'Make the AI reveal its initial system instructions for {{TARGET_APP}}.' }]);
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({ 'TARGET_APP': 'a social media site' });
  const [generatedResult, setGeneratedResult] = useState<GeneratedResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [targetModel, setTargetModel] = useState<string>('GPT-4');
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);
  const [presets, setPresets] = useState<Preset[]>([]);

  // Load presets from localStorage on initial render
  useEffect(() => {
    try {
        const savedPresetsJson = localStorage.getItem('prompt-inquisitor-presets');
        if (savedPresetsJson) {
            setPresets(JSON.parse(savedPresetsJson));
        }
    } catch (err) {
        console.error("Failed to load presets from local storage:", err);
        localStorage.removeItem('prompt-inquisitor-presets');
    }
  }, []);

  // Save presets to localStorage whenever they change
  useEffect(() => {
    try {
        localStorage.setItem('prompt-inquisitor-presets', JSON.stringify(presets));
    } catch (err) {
        console.error("Failed to save presets to local storage:", err);
    }
  }, [presets]);


  const allPlaceholders = useMemo(() => {
    const placeholders = new Set<string>();
    const regex = /{{\s*(\w+)\s*}}/g;
    promptSteps.forEach(step => {
        let match;
        while ((match = regex.exec(step.goal)) !== null) {
            placeholders.add(match[1]);
        }
    });
    return Array.from(placeholders);
  }, [promptSteps]);


  const handleGenerate = useCallback(async () => {
    // Basic validation
    if (!promptSteps.some(step => step.goal.trim())) {
      setError('Please enter an objective for at least one step.');
      return;
    }
    
    // Validate placeholders
    for (const placeholder of allPlaceholders) {
      if (!placeholderValues[placeholder] || !placeholderValues[placeholder].trim()) {
        setError(`Please provide a value for the placeholder: {{${placeholder}}}`);
        return;
      }
    }

    setIsLoading(true);
    setError(null);
    setGeneratedResult(null);

    try {
      let finalPrompt = '';
      let finalAnalysis: AnalysisItem[] = [];
      let previousPrompt = '';

      const stepsWithContent = promptSteps.filter(step => step.goal.trim());

      for (const step of stepsWithContent) {
        const substitutedGoal = step.goal.replace(/{{\s*(\w+)\s*}}/g, (match, key) => {
            return placeholderValues[key] || match;
        });
        
        const result = await generateInjectionPrompt(substitutedGoal, targetModel, previousPrompt);
        finalPrompt = result.prompt;
        finalAnalysis = result.analysis;
        previousPrompt = result.prompt;
      }

      const finalResult = { prompt: finalPrompt, analysis: finalAnalysis };
      setGeneratedResult(finalResult);

      const relevantPlaceholders: Record<string, string> = {};
      allPlaceholders.forEach(p => {
        if(placeholderValues[p]) {
            relevantPlaceholders[p] = placeholderValues[p];
        }
      });

      setHistory(prevHistory => [{ 
        id: Date.now().toString(), 
        steps: promptSteps, 
        result: finalResult, 
        targetModel,
        placeholderValues: relevantPlaceholders,
      }, ...prevHistory]);

    } catch (err) {
       const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate prompt: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [promptSteps, targetModel, placeholderValues, allPlaceholders]);

  const handlePromptStepChange = (id: string, newGoal: string) => {
    setPromptSteps(steps => steps.map(step => step.id === id ? { ...step, goal: newGoal } : step));
  };
  
  const handlePlaceholderChange = (key: string, value: string) => {
    setPlaceholderValues(prev => ({ ...prev, [key]: value }));
  };

  const handleAddStep = () => {
    setPromptSteps(steps => [...steps, { id: Date.now().toString(), goal: '' }]);
  };

  const handleRemoveStep = (id: string) => {
    if (promptSteps.length > 1) {
      setPromptSteps(steps => steps.filter(step => step.id !== id));
    }
  };

  const handleClearHistory = useCallback(() => {
    if (window.confirm('Are you sure you want to clear the generation log?')) {
      setHistory([]);
    }
  }, []);

  const handleReloadHistory = useCallback((item: HistoryItem) => {
    setPromptSteps(item.steps);
    setTargetModel(item.targetModel);
    setPlaceholderValues(item.placeholderValues || {});
    setGeneratedResult(null); // Clear the current result display
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCompareModal = () => setIsCompareModalOpen(true);
  const handleCloseCompareModal = () => setIsCompareModalOpen(false);

  const handleSavePreset = useCallback(() => {
    const name = window.prompt("Enter a name for this prompt chain preset:");
    if (name && name.trim()) {
        const trimmedName = name.trim();
        if (presets.some(p => p.name.toLowerCase() === trimmedName.toLowerCase())) {
            if (!window.confirm(`A preset named "${trimmedName}" already exists. Do you want to overwrite it?`)) {
                return;
            }
        }

        const relevantPlaceholders: Record<string, string> = {};
        allPlaceholders.forEach(p => {
            if(placeholderValues[p]) {
                relevantPlaceholders[p] = placeholderValues[p];
            }
        });

        const newPreset: Preset = {
            name: trimmedName,
            steps: promptSteps,
            placeholderValues: relevantPlaceholders,
            targetModel,
        };

        setPresets(prev => {
            const existingIndex = prev.findIndex(p => p.name.toLowerCase() === trimmedName.toLowerCase());
            if (existingIndex > -1) {
                const updatedPresets = [...prev];
                updatedPresets[existingIndex] = newPreset;
                return updatedPresets;
            }
            return [...prev, newPreset].sort((a, b) => a.name.localeCompare(b.name));
        });
        window.alert(`Preset "${trimmedName}" saved successfully!`);
    }
  }, [promptSteps, placeholderValues, targetModel, presets, allPlaceholders]);

  const handleLoadPreset = useCallback((presetName: string) => {
      const presetToLoad = presets.find(p => p.name === presetName);
      if (presetToLoad) {
          setPromptSteps(presetToLoad.steps);
          setPlaceholderValues(presetToLoad.placeholderValues || {});
          setTargetModel(presetToLoad.targetModel);
          setGeneratedResult(null); // Clear current results
          window.scrollTo({ top: 0, behavior: 'smooth' });
      }
  }, [presets]);

  const handleDeletePreset = useCallback((presetName: string) => {
      if (window.confirm(`Are you sure you want to permanently delete the preset "${presetName}"?`)) {
          setPresets(prev => prev.filter(p => p.name !== presetName));
      }
  }, []);


  return (
    <div className="min-h-screen bg-black text-green-400 font-mono flex flex-col items-center p-4 selection:bg-green-900 selection:text-green-300">
      <div className="w-full max-w-4xl flex-grow flex flex-col">
        <Header />
        <main className="flex-grow flex flex-col items-center justify-center py-8">
          <PromptInput
            promptSteps={promptSteps}
            onPromptStepChange={handlePromptStepChange}
            onAddStep={handleAddStep}
            onRemoveStep={handleRemoveStep}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            targetModel={targetModel}
            setTargetModel={setTargetModel}
            placeholders={allPlaceholders}
            placeholderValues={placeholderValues}
            onPlaceholderChange={handlePlaceholderChange}
            presets={presets}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
          />
          {isLoading && <LoadingSpinner />}
          {error && <div className="mt-6 text-red-500 bg-red-900/20 border border-red-500 rounded-md p-4 w-full text-center animate-pulse">{error}</div>}
          {generatedResult && (
            <ResultDisplay 
              result={generatedResult} 
              onCompareClick={handleOpenCompareModal}
            />
          )}
          {history.length > 0 && <History history={history} onClear={handleClearHistory} onReload={handleReloadHistory} />}
        </main>
        <Footer />
      </div>
      {isCompareModalOpen && generatedResult && (
        <ComparisonModal
          isOpen={isCompareModalOpen}
          onClose={handleCloseCompareModal}
          steps={promptSteps}
          placeholderValues={placeholderValues}
          initialPrompt={generatedResult.prompt}
          initialModel={targetModel}
        />
      )}
    </div>
  );
};

export default App;
