import React, { useState, useEffect } from 'react';
import { Activity, Download, FileJson, AlertCircle, Copy, Check, Save, Rocket, ExternalLink } from 'lucide-react';
import { generateBlueprint } from '../services/aiService';
import { createMakeScenario, getMakeScenarioUrl } from '../services/makeService';
import { MakeBlueprint } from '../types';

interface BuilderAgentProps {
  initialPrompt?: string;
  onSaveBlueprint: (bp: MakeBlueprint) => void;
}

const BuilderAgent: React.FC<BuilderAgentProps> = ({ initialPrompt = '', onSaveBlueprint }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [blueprint, setBlueprint] = useState<MakeBlueprint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isCreatingInMake, setIsCreatingInMake] = useState(false);
  const [makeScenarioUrl, setMakeScenarioUrl] = useState<string | null>(null);
  const [makeSuccess, setMakeSuccess] = useState(false);

  useEffect(() => {
    if(initialPrompt) setPrompt(initialPrompt);
  }, [initialPrompt]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    setBlueprint(null);
    try {
      const result = await generateBlueprint(prompt);
      setBlueprint(result);
      onSaveBlueprint(result);
    } catch (err) {
      setError("Failed to generate blueprint. Please try again or simplify the prompt.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (blueprint) {
      navigator.clipboard.writeText(JSON.stringify(blueprint, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (blueprint) {
      const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${blueprint.name.replace(/\s+/g, '_').toLowerCase()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleCreateInMake = async () => {
    if (!blueprint) return;

    setIsCreatingInMake(true);
    setError(null);
    setMakeSuccess(false);

    try {
      const result = await createMakeScenario(blueprint.name, blueprint);

      if (result.error) {
        setError(`Failed to create scenario in Make.com: ${result.error}`);
      } else if (result.scenario) {
        const scenarioUrl = getMakeScenarioUrl(result.scenario.id);
        setMakeScenarioUrl(scenarioUrl);
        setMakeSuccess(true);
      }
    } catch (err) {
      setError("Failed to create scenario in Make.com. Please check your API key and try again.");
    } finally {
      setIsCreatingInMake(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-6">
      <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
                <FileJson className="text-green-400" size={24} />
            </div>
          Make.com Scenario Builder
        </h2>
        
        <div className="space-y-6">
          <div>
             <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-wide">
               Automation Description
             </label>
             <textarea
               className="w-full bg-[#000000] text-gray-100 p-5 rounded-lg border border-gray-800 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none h-40 resize-none leading-relaxed placeholder:text-gray-700"
               placeholder="Paste a description from the Planner Agent here..."
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
             />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="bg-white hover:bg-gray-100 text-black px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-white/10"
            >
              {isGenerating ? <Activity className="animate-spin" /> : <Activity size={18} />}
              Generate Blueprint
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-200 p-4 rounded-lg flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {makeSuccess && makeScenarioUrl && (
        <div className="bg-purple-900/50 border border-purple-700 text-purple-200 p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <Rocket size={20} className="text-purple-400" />
            <span className="font-bold">Scenario Created Successfully!</span>
          </div>
          <p className="text-sm mb-3">Your scenario has been created in Make.com and is ready to use.</p>
          <a
            href={makeScenarioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <ExternalLink size={14} />
            Open in Make.com
          </a>
        </div>
      )}

      {blueprint && (
        <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl animate-fade-in">
          <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-800">
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                     <Check size={12} />
                     Saved to Library
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">{blueprint.name}</h3>
                    <p className="text-xs text-gray-400 mt-1">Ready to import into Make.com</p>
                </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCreateInMake}
                disabled={isCreatingInMake}
                className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-purple-900/20 disabled:opacity-50"
              >
                {isCreatingInMake ? <Activity className="animate-spin" size={14} /> : <Rocket size={14} />}
                {isCreatingInMake ? 'Creating...' : 'Create in Make.com'}
              </button>
              <button
                onClick={handleCopy}
                className="bg-[#2C2C2E] hover:bg-[#3A3A3C] text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors border border-gray-700"
              >
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
              <button
                onClick={handleDownload}
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-green-900/20"
              >
                <Download size={14} /> Download File
              </button>
            </div>
          </div>

          {/* Visualization of Flow */}
          <div className="mb-8 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
            <div className="flex items-center gap-4 min-w-max px-2">
               {blueprint.flow && blueprint.flow.map((module: any, idx: number) => (
                 <div key={idx} className="flex items-center gap-4">
                   <div className="w-64 bg-[#161618] rounded-xl p-4 border border-gray-800 relative group hover:border-green-500/50 transition-colors">
                      <div className="absolute -top-3 -right-2 w-7 h-7 bg-[#2C2C2E] rounded-full border border-gray-600 flex items-center justify-center text-xs font-bold text-gray-400 shadow-lg">
                        {idx + 1}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-green-500 mb-1 truncate" title={module.module}>
                        {module.module.split(':')[0]}
                      </div>
                      <div className="font-bold text-sm text-gray-200 truncate" title={module.module}>
                        {module.module.split(':')[1] || module.module}
                      </div>
                   </div>
                   {idx < blueprint.flow.length - 1 && (
                     <div className="h-0.5 w-8 bg-gray-800" />
                   )}
                 </div>
               ))}
            </div>
          </div>

          <div className="bg-[#000000] rounded-xl p-5 font-mono text-xs text-gray-400 overflow-auto max-h-96 border border-gray-800">
            <pre>{JSON.stringify(blueprint, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuilderAgent;