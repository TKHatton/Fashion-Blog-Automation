import React, { useState } from 'react';
import { Copy, Check, FileCode, Bot, Hammer } from 'lucide-react';
import { FIXED_PYTHON_CODE, MAKE_AGENT_CODE } from '../constants';

const CodeRepo: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PLANNER' | 'BUILDER'>('PLANNER');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const code = activeTab === 'PLANNER' ? FIXED_PYTHON_CODE : MAKE_AGENT_CODE;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl">
        <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
                <div className="bg-blue-600/20 p-3 rounded-xl text-blue-400">
                    <FileCode size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Agent Source Code</h2>
                    <p className="text-sm text-gray-400">Python scripts for local execution & direct API access.</p>
                </div>
            </div>
            <button
                onClick={handleCopy}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 transition-colors font-semibold shadow-lg shadow-blue-900/20"
            >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied to Clipboard' : 'Copy Code'}
            </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 border-b border-gray-800">
            <button
                onClick={() => setActiveTab('PLANNER')}
                className={`px-4 py-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-all ${
                    activeTab === 'PLANNER' 
                    ? 'border-blue-500 text-blue-400 bg-blue-900/10 rounded-t-lg' 
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/30 rounded-t-lg'
                }`}
            >
                <Bot size={16} />
                1. Planner Agent (automation_planner.py)
            </button>
            <button
                onClick={() => setActiveTab('BUILDER')}
                className={`px-4 py-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-all ${
                    activeTab === 'BUILDER' 
                    ? 'border-green-500 text-green-400 bg-green-900/10 rounded-t-lg' 
                    : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/30 rounded-t-lg'
                }`}
            >
                <Hammer size={16} />
                2. Make Builder (make_agent.py)
            </button>
        </div>

        <div className="bg-[#000000] rounded-xl p-5 border border-gray-800">
             <div className="flex justify-between items-center mb-4">
                 <div className="text-xs font-mono text-gray-500">
                     {activeTab === 'PLANNER' 
                        ? 'Analyzes requirements & creates JSON plans. Now saves with dynamic filenames (e.g. kool_aid_plan.json).' 
                        : 'Connects to Make.com API to build scenarios directly. Prompts for API Keys.'}
                 </div>
             </div>
            <div className="font-mono text-xs text-gray-300 overflow-auto max-h-[500px] leading-relaxed pr-2 custom-scrollbar">
                <pre>{activeTab === 'PLANNER' ? FIXED_PYTHON_CODE : MAKE_AGENT_CODE}</pre>
            </div>
        </div>

        <div className="mt-6 bg-[#161618] rounded-xl p-5 border border-gray-800">
            <h3 className="text-sm font-bold text-white mb-3">How to run locally:</h3>
            <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
                <li>Install dependencies: <code className="bg-gray-800 px-1.5 py-0.5 rounded text-gray-200">pip install anthropic requests</code></li>
                <li>Save the first code block as <code className="text-blue-400">automation_planner.py</code></li>
                <li>Save the second code block as <code className="text-green-400">make_agent.py</code></li>
                <li>Run the planner: <code className="bg-gray-800 px-1.5 py-0.5 rounded text-gray-200">python3 automation_planner.py</code></li>
                <li>It will generate a specific plan file (e.g., <code className="text-blue-400">blog_automation_plan.json</code>)</li>
                <li>Run the builder: <code className="bg-gray-800 px-1.5 py-0.5 rounded text-gray-200">python3 make_agent.py</code></li>
                <li>Paste the description from the generated plan when prompted.</li>
                <li><strong className="text-green-400">Result:</strong> The builder will create the scenario directly in your Make.com account!</li>
            </ol>
        </div>
      </div>
    </div>
  );
};

export default CodeRepo;