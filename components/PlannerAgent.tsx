import React, { useState } from 'react';
import { Play, CheckCircle, AlertTriangle, ArrowRight, Brain, Settings, FileText, ChevronRight, Activity, Save } from 'lucide-react';
import { exploreApproaches, evaluateApproaches, createPlan } from '../services/aiService';
import { Approach, Evaluation, Plan } from '../types';

interface PlannerAgentProps {
  onPlanCreated: (plan: Plan) => void;
  onSavePlan: (plan: Plan) => void;
  initialDescription?: string;
  initialPlan?: Plan;
}

const PlannerAgent: React.FC<PlannerAgentProps> = ({ onPlanCreated, onSavePlan, initialDescription = '', initialPlan }) => {
  const [description, setDescription] = useState(initialDescription);
  const [step, setStep] = useState<number>(initialPlan ? 3 : 0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [approaches, setApproaches] = useState<Approach[]>([]);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [plan, setPlan] = useState<Plan | null>(initialPlan || null);

  const handleBrainstorm = async () => {
    if (!description.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await exploreApproaches(description);
      if (result.approaches) {
        setApproaches(result.approaches);
        setStep(1);
      } else {
        setError("Could not generate approaches. Please try again.");
      }
    } catch (err) {
      setError("Failed to connect to AI service. check API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEvaluate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await evaluateApproaches({ approaches }, description);
      setEvaluation(result);
      setStep(2);
    } catch (err) {
      setError("Failed to evaluate approaches.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePlan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const selectedApproach = approaches.find(a => a.name === evaluation?.recommended_approach);
      const result = await createPlan(description, selectedApproach);
      const completePlan = { ...result, original_description: description };
      setPlan(completePlan);
      setStep(3);
      onSavePlan(completePlan);
    } catch (err) {
      setError("Failed to create final plan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-8">
      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute top-4 left-0 w-full h-0.5 bg-[#2C2C2E] -z-10"></div>
        
        {['Describe', 'Brainstorm', 'Evaluate', 'Plan'].map((label, idx) => (
          <div key={label} className="flex flex-col items-center relative z-10 group cursor-default">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm mb-3 transition-all duration-500 shadow-xl border-4 ${
              step >= idx 
                ? 'bg-purple-600 border-[#1C1C1E] text-white shadow-purple-900/50 scale-110' 
                : 'bg-[#2C2C2E] border-[#1C1C1E] text-gray-500'
            }`}>
              {step > idx ? <CheckCircle size={16} /> : idx + 1}
            </div>
            <span className={`text-xs font-semibold tracking-wide transition-colors duration-300 ${
              step >= idx ? 'text-purple-300' : 'text-gray-500'
            }`}>{label}</span>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-700/50 text-red-200 p-4 rounded-xl flex items-center gap-3 backdrop-blur-sm animate-fade-in">
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {/* Step 0: Input */}
      {step === 0 && (
        <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-purple-500/10 p-2.5 rounded-lg">
                <FileText className="text-purple-400" size={24} />
            </div>
            <div>
                <h2 className="text-xl font-bold text-white">
                    Describe Automation
                </h2>
                <p className="text-gray-400 text-sm">
                    Describe what you want to build in detail. Include triggers, actions, and specific tools.
                </p>
            </div>
          </div>
          
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <textarea
                className="relative w-full bg-[#000000] text-gray-100 p-5 rounded-lg border border-gray-800 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none h-48 resize-none text-base leading-relaxed transition-all placeholder:text-gray-700"
                placeholder="e.g. Every Tuesday at 9am, check Google Sheets for new rows..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleBrainstorm}
              disabled={isLoading || !description.trim()}
              className="bg-white hover:bg-gray-100 text-black px-8 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-white/10 transform hover:-translate-y-0.5"
            >
              {isLoading ? <Activity className="animate-spin" /> : <Play size={18} fill="currentColor" />}
              Analyze & Brainstorm
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Approaches */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-500/10 p-2 rounded-lg">
                <Brain className="text-purple-400" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-white">Brainstormed Approaches</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {approaches.map((approach, idx) => (
              <div key={idx} className="bg-[#1C1C1E] rounded-2xl p-6 border border-gray-800 hover:border-purple-500/30 transition-all hover:bg-gray-800/40 backdrop-blur-sm group">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-lg text-gray-200 group-hover:text-purple-300 transition-colors">{approach.name}</h3>
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full tracking-wider border ${
                    approach.complexity === 'simple' 
                        ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800/50' 
                        : 'bg-amber-900/30 text-amber-400 border-amber-800/50'
                  }`}>
                    {approach.complexity}
                  </span>
                </div>
                <p className="text-gray-400 text-sm mb-5 leading-relaxed">{approach.description}</p>
                
                <div className="bg-[#111111] rounded-lg p-3 mb-5 border border-gray-800">
                  <div className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">Key Insight</div>
                  <div className="text-sm text-gray-400 italic">"{approach.key_insight}"</div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-emerald-400 font-bold block mb-2 flex items-center gap-1"><CheckCircle size={12}/> Pros</span>
                    <ul className="space-y-1.5">
                      {approach.pros.map((p, i) => (
                        <li key={i} className="text-gray-500 flex items-start gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                            {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-rose-400 font-bold block mb-2 flex items-center gap-1"><AlertTriangle size={12}/> Cons</span>
                    <ul className="space-y-1.5">
                      {approach.cons.map((c, i) => (
                        <li key={i} className="text-gray-500 flex items-start gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
                            {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-4">
            <button
              onClick={handleEvaluate}
              disabled={isLoading}
              className="bg-white hover:bg-gray-100 text-black px-8 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-white/10 transform hover:-translate-y-0.5"
            >
               {isLoading ? <Activity className="animate-spin" /> : <Settings size={18} />}
              Evaluate & Select Best
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Evaluation */}
      {step === 2 && evaluation && (
        <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl space-y-8 backdrop-blur-sm">
          <div className="flex items-center gap-4 border-b border-gray-800 pb-6">
            <div className="bg-emerald-500/10 p-3 rounded-xl text-emerald-400 border border-emerald-500/20">
              <CheckCircle size={28} />
            </div>
            <div>
              <div className="text-xs text-emerald-400 font-bold tracking-wider uppercase mb-1">AI Recommendation</div>
              <h2 className="text-2xl font-bold text-white">{evaluation.recommended_approach}</h2>
            </div>
          </div>
          
          <div className="space-y-6">
            <div className="bg-[#111111] p-5 rounded-xl border border-gray-800">
              <h3 className="text-sm font-bold text-gray-200 mb-2 uppercase tracking-wide">Reasoning</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{evaluation.reasoning}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-amber-900/10 p-5 rounded-xl border border-amber-500/10">
                <h3 className="text-sm font-bold text-amber-500 mb-3 flex items-center gap-2">
                  <AlertTriangle size={16} /> Risk Assessment
                </h3>
                <p className="text-amber-200/60 text-sm leading-relaxed">{evaluation.risk_assessment}</p>
              </div>
              <div className="bg-blue-900/10 p-5 rounded-xl border border-blue-500/10">
                <h3 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2">
                  <Activity size={16} /> Optimization Notes
                </h3>
                <p className="text-blue-200/60 text-sm leading-relaxed">{evaluation.optimization_notes}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleCreatePlan}
              disabled={isLoading}
              className="bg-white hover:bg-gray-100 text-black px-8 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-white/10 transform hover:-translate-y-0.5"
            >
               {isLoading ? <Activity className="animate-spin" /> : <FileText size={18} />}
              Generate Detailed Implementation Plan
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Plan */}
      {step === 3 && plan && (
        <div className="space-y-6">
           <div className="bg-[#1C1C1E] rounded-2xl p-8 border border-gray-800 shadow-xl backdrop-blur-sm">
             <div className="flex justify-between items-center mb-8">
               <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                 Implementation Plan
               </h2>
               <div className="flex items-center gap-3">
                   <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-400 text-xs font-medium rounded-full border border-green-500/20">
                     <CheckCircle size={12} />
                     Saved to Library
                   </div>
                   <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide border ${
                       plan.complexity === 'simple' 
                       ? 'bg-emerald-900/20 text-emerald-400 border-emerald-800/50' 
                       : 'bg-amber-900/20 text-amber-400 border-amber-800/50'
                   }`}>
                     {plan.complexity.toUpperCase()}
                   </span>
               </div>
             </div>

             <div className="space-y-6">
               {plan.automations.map((auto, i) => (
                 <div key={i} className="bg-[#161618] rounded-xl p-6 border border-gray-800 hover:border-purple-500/30 transition-all">
                   <div className="flex justify-between items-start mb-5">
                     <h3 className="text-lg font-bold text-gray-200 flex items-center gap-3">
                       <span className="bg-[#2C2C2E] w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-gray-400 border border-gray-700">{i+1}</span>
                       {auto.name}
                     </h3>
                     <span className="text-xs font-medium text-gray-500 bg-[#2C2C2E] px-3 py-1 rounded-full border border-gray-700">Est. Modules: {auto.estimated_modules}</span>
                   </div>
                   <p className="text-gray-400 text-sm mb-6 pl-11 leading-relaxed">{auto.description}</p>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-11 text-xs">
                     <div>
                       <span className="text-gray-500 font-bold block mb-2 uppercase tracking-wider">Module Breakdown</span>
                       <ul className="space-y-2">
                         {auto.module_breakdown.map((m, idx) => (
                             <li key={idx} className="flex items-start gap-2 text-gray-400">
                                 <ArrowRight size={12} className="mt-0.5 text-gray-600 shrink-0"/>
                                 {m}
                             </li>
                         ))}
                       </ul>
                     </div>
                     <div>
                        <span className="text-gray-500 font-bold block mb-2 uppercase tracking-wider">Connections Required</span>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {auto.required_connections.map((c, idx) => (
                            <span key={idx} className="bg-[#2C2C2E] px-2.5 py-1 rounded-md border border-gray-700 text-gray-400">{c}</span>
                          ))}
                        </div>
                        {auto.triggers_next && (
                          <div className="bg-purple-900/10 p-3 rounded-lg border border-purple-500/20">
                            <span className="text-purple-400 font-bold block mb-1 uppercase tracking-wider text-[10px]">Next Trigger</span>
                            <span className="text-gray-300 flex items-center gap-1">
                              {auto.triggers_next}
                            </span>
                          </div>
                        )}
                     </div>
                   </div>

                   <div className="mt-6 pt-6 border-t border-gray-800 flex justify-end gap-3">
                     <button
                        onClick={() => onPlanCreated(plan)}
                        className="group flex items-center gap-2 text-sm font-bold text-white bg-purple-600 hover:bg-purple-500 px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-900/20"
                     >
                       Open in Builder 
                       <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                     </button>
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default PlannerAgent;