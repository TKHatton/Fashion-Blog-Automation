import React, { useState } from 'react';
import { Bot, Layers, Code2, LayoutDashboard, Sparkles, Terminal, BookOpen, Settings2 } from 'lucide-react';
import PlannerAgent from './components/PlannerAgent';
import BuilderAgent from './components/BuilderAgent';
import Library from './components/Library';
import CodeRepo from './components/CodeRepo';
import { AgentMode, Plan, MakeBlueprint } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

export default function App() {
  const [activeMode, setActiveMode] = useState<AgentMode>(AgentMode.PLANNER);
  const [builderPrompt, setBuilderPrompt] = useState<string>("");
  const [loadedPlan, setLoadedPlan] = useState<Plan | undefined>(undefined);
  
  const { items, saveItem, deleteItem } = useLocalStorage();

  // Default prompt from user request
  const defaultPlannerPrompt = `Create an automation that runs every Tuesday at 9am. The Google Sheet ID is 1Z02pk18jsqMVOUijgq-togwk7WqpcgO1mmIA6l9eRYs and it's named 'SHE IS AI Blog Automation'. Search the 'Blog Queue' sheet for the first row where the Status column equals 'Queued'. Update that row's Status to 'In Progress'. Read the Topic from that row. Read the Research Notes from that row. Read the writing guidelines from the 'Prompt Resources' sheet. Use OpenAI to create a detailed blog outline based on the topic and research notes, following my writing guidelines. Use OpenAI to write a 1500-word blog post based on the outline, following all my writing guidelines. Write the outline back to the 'Outline' column in that same row. Write the blog post back to the 'Blog Text' column in that same row. Update the Status to 'Pending Review'.`;

  const handlePlanCreated = (plan: Plan) => {
    if (plan.automations && plan.automations.length > 0) {
      setBuilderPrompt(plan.automations[0].description);
      setActiveMode(AgentMode.BUILDER);
    }
  };

  const handleSavePlan = (plan: Plan) => {
    saveItem('PLAN', plan);
  };

  const handleSaveBlueprint = (bp: MakeBlueprint) => {
    saveItem('BLUEPRINT', bp);
  };

  const handleLoadPlan = (plan: Plan) => {
    setLoadedPlan(plan);
    setActiveMode(AgentMode.PLANNER);
  };

  return (
    <div className="min-h-screen bg-[#111111] text-gray-200 font-sans selection:bg-purple-500/30">
      <div className="flex min-h-screen">
        {/* Sidebar Navigation */}
        <nav className="w-72 bg-[#161618] border-r border-[#2C2C2E] p-6 flex flex-col fixed h-full z-20">
          <div className="flex items-center gap-3 mb-10 pl-2">
            <div className="bg-gradient-to-br from-white to-gray-400 p-2 rounded-lg shadow-lg">
              <Bot className="text-black" size={20} strokeWidth={2.5} />
            </div>
            <div>
                <h1 className="text-lg font-bold text-white tracking-tight leading-none">Automate</h1>
                <span className="text-[10px] text-gray-500 font-medium tracking-widest uppercase">Architect</span>
            </div>
          </div>

          <div className="space-y-2 flex-1">
             <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest pl-3 mb-2">Workspace</div>
             
             <button
              onClick={() => setActiveMode(AgentMode.PLANNER)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                activeMode === AgentMode.PLANNER 
                  ? 'bg-white text-black shadow-lg shadow-white/5 font-semibold' 
                  : 'text-gray-400 hover:text-white hover:bg-[#2C2C2E]'
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Planner</span>
              {activeMode === AgentMode.PLANNER && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-500"></div>}
            </button>
            
            <button
              onClick={() => setActiveMode(AgentMode.BUILDER)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                activeMode === AgentMode.BUILDER
                  ? 'bg-white text-black shadow-lg shadow-white/5 font-semibold' 
                  : 'text-gray-400 hover:text-white hover:bg-[#2C2C2E]'
              }`}
            >
              <Layers size={18} />
              <span>Builder</span>
              {activeMode === AgentMode.BUILDER && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500"></div>}
            </button>

            <button
              onClick={() => setActiveMode(AgentMode.LIBRARY)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                activeMode === AgentMode.LIBRARY
                  ? 'bg-white text-black shadow-lg shadow-white/5 font-semibold' 
                  : 'text-gray-400 hover:text-white hover:bg-[#2C2C2E]'
              }`}
            >
              <BookOpen size={18} />
              <div className="flex-1 flex justify-between items-center">
                  <span>Library</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${activeMode === AgentMode.LIBRARY ? 'bg-gray-200 text-black' : 'bg-[#2C2C2E] text-gray-500'}`}>{items.length}</span>
              </div>
            </button>

            <div className="pt-6 mt-6 border-t border-[#2C2C2E]">
               <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest pl-3 mb-2">Developers</div>
               <button
                onClick={() => setActiveMode(AgentMode.CODE_REPO)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  activeMode === AgentMode.CODE_REPO
                    ? 'bg-white text-black shadow-lg shadow-white/5 font-semibold' 
                    : 'text-gray-400 hover:text-white hover:bg-[#2C2C2E]'
                }`}
              >
                <Terminal size={18} />
                <span>Source Code</span>
              </button>
            </div>
          </div>

          <div className="mt-auto">
             <div className="bg-[#2C2C2E]/50 rounded-xl p-4 border border-[#2C2C2E]">
                <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="text-purple-400" size={14} />
                    <span className="text-xs font-bold text-gray-300">Pro Tip</span>
                </div>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                   Use the Library to save your best workflows. Copy the JSON and import directly into Make.com.
                </p>
             </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 ml-72 p-8">
          <header className="flex justify-between items-center mb-8">
             <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">
                    {activeMode === AgentMode.PLANNER && 'Automation Planner'}
                    {activeMode === AgentMode.BUILDER && 'Scenario Builder'}
                    {activeMode === AgentMode.LIBRARY && 'Library'}
                    {activeMode === AgentMode.CODE_REPO && 'Source Code'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                    {activeMode === AgentMode.PLANNER && 'Architect complex workflows with AI assistance.'}
                    {activeMode === AgentMode.BUILDER && 'Generate production-ready JSON blueprints.'}
                    {activeMode === AgentMode.LIBRARY && 'Manage your saved plans and scenarios.'}
                    {activeMode === AgentMode.CODE_REPO && 'Access the Python agent for direct API integration.'}
                </p>
             </div>
             
             <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1C1C1E] border border-[#2C2C2E] rounded-full">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-xs font-medium text-gray-400">System Active</span>
                 </div>
             </div>
          </header>

          <div className="bg-[#111111] rounded-3xl min-h-[600px] border border-[#2C2C2E] relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/5 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-900/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="relative z-10">
                {activeMode === AgentMode.PLANNER && (
                <PlannerAgent 
                    onPlanCreated={handlePlanCreated} 
                    onSavePlan={handleSavePlan}
                    initialDescription={defaultPlannerPrompt} 
                    initialPlan={loadedPlan}
                />
                )}
                {activeMode === AgentMode.BUILDER && (
                <BuilderAgent 
                    initialPrompt={builderPrompt} 
                    onSaveBlueprint={handleSaveBlueprint}
                />
                )}
                {activeMode === AgentMode.LIBRARY && (
                <Library 
                    items={items} 
                    onDelete={deleteItem} 
                    onLoadPlan={handleLoadPlan}
                />
                )}
                {activeMode === AgentMode.CODE_REPO && (
                <CodeRepo />
                )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}