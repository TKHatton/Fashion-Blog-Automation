import React, { useState } from 'react';
import { Trash2, Copy, FileText, FileJson, Calendar, ChevronDown, ChevronRight, Check } from 'lucide-react';
import { SavedItem, Plan, MakeBlueprint } from '../types';

interface LibraryProps {
  items: SavedItem[];
  onDelete: (id: string) => void;
  onLoadPlan?: (plan: Plan) => void;
  onLoadBlueprint?: (bp: MakeBlueprint) => void;
}

const Library: React.FC<LibraryProps> = ({ items, onDelete, onLoadPlan, onLoadBlueprint }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleCopy = (e: React.MouseEvent, item: SavedItem) => {
    e.stopPropagation();
    const text = JSON.stringify(item.data, null, 2);
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-gray-500">
        <div className="bg-gray-800/50 p-6 rounded-full mb-4">
            <FileText size={48} className="opacity-50" />
        </div>
        <h3 className="text-xl font-bold text-gray-300 mb-2">Library is Empty</h3>
        <p className="max-w-md text-center">
            Plans and blueprints you generate will automatically appear here.
            Use the Planner or Builder to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Automation Library</h2>
        <span className="text-sm text-gray-500 font-medium bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
            {items.length} Saved Items
        </span>
      </div>

      <div className="grid gap-4">
        {items.map((item) => (
          <div 
            key={item.id} 
            className={`bg-[#1C1C1E] border transition-all duration-200 rounded-xl overflow-hidden ${
                expandedId === item.id 
                ? 'border-purple-500/30 shadow-2xl shadow-purple-900/10' 
                : 'border-gray-800 hover:border-gray-700'
            }`}
          >
            <div 
                onClick={() => toggleExpand(item.id)}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-800/30 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${
                    item.type === 'PLAN' ? 'bg-purple-500/10 text-purple-400' : 'bg-green-500/10 text-green-400'
                }`}>
                    {item.type === 'PLAN' ? <FileText size={20} /> : <FileJson size={20} />}
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-200">{item.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar size={12}/> {formatDate(item.date)}</span>
                        <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                        <span className="uppercase tracking-wider font-semibold">{item.type}</span>
                    </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                    onClick={(e) => handleCopy(e, item)}
                    className="p-2 text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                    title="Copy JSON"
                >
                    {copiedId === item.id ? <Check size={18} className="text-green-400"/> : <Copy size={18} />}
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete"
                >
                    <Trash2 size={18} />
                </button>
                {expandedId === item.id ? <ChevronDown size={20} className="text-gray-500"/> : <ChevronRight size={20} className="text-gray-500"/>}
              </div>
            </div>

            {expandedId === item.id && (
                <div className="border-t border-gray-800 bg-[#161618] p-6 animate-fade-in">
                    {item.type === 'PLAN' ? (
                        <div className="space-y-4">
                            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                                <span className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-2 block">Description</span>
                                <p className="text-gray-300 text-sm leading-relaxed">{(item.data as Plan).original_description || (item.data as Plan).automations[0].description}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                                    <span className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-2 block">Strategy</span>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-400">Complexity</span>
                                            <span className="text-white font-medium capitalize">{(item.data as Plan).complexity}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-400">Automations</span>
                                            <span className="text-white font-medium">{(item.data as Plan).automations.length}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800 flex items-center justify-center">
                                     {onLoadPlan && (
                                        <button 
                                            onClick={() => onLoadPlan(item.data as Plan)}
                                            className="text-purple-400 hover:text-purple-300 text-sm font-bold flex items-center gap-2"
                                        >
                                            Load into Planner <ChevronRight size={14} />
                                        </button>
                                     )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                             <div className="flex gap-2 overflow-x-auto pb-2">
                                {(item.data as MakeBlueprint).flow.map((mod: any, i: number) => (
                                    <div key={i} className="flex-shrink-0 bg-gray-800 border border-gray-700 p-3 rounded-lg w-48">
                                        <div className="text-[10px] text-green-400 font-mono mb-1 truncate">{mod.module}</div>
                                        <div className="text-xs font-bold text-gray-300 truncate">Module {mod.id}</div>
                                    </div>
                                ))}
                             </div>
                             <div className="bg-gray-950 p-4 rounded-lg border border-gray-900 font-mono text-xs text-gray-500 overflow-hidden h-32 relative">
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-950 pointer-events-none"></div>
                                {JSON.stringify(item.data, null, 2)}
                             </div>
                        </div>
                    )}
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Library;