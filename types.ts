export interface Approach {
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  estimated_modules: number;
  complexity: string;
  uses_custom_code: boolean;
  key_insight: string;
}

export interface Evaluation {
  recommended_approach: string;
  reasoning: string;
  risk_assessment: string;
  optimization_notes: string;
}

export interface AutomationStep {
  name: string;
  priority: number;
  description: string;
  estimated_modules: number;
  module_breakdown: string[];
  triggers_next: string | null;
  required_connections: string[];
}

export interface Plan {
  id?: string;
  timestamp?: number;
  complexity: 'simple' | 'complex';
  reasoning: string;
  estimated_blueprint_size: string;
  api_risk_factors: string[];
  automations: AutomationStep[];
  build_order: string[];
  setup_notes: string;
  user_manual_steps: string;
  original_description?: string;
}

export interface MakeBlueprint {
  id?: string;
  timestamp?: number;
  name: string;
  flow: any[];
  metadata: any;
}

export enum AgentMode {
  PLANNER = 'PLANNER',
  BUILDER = 'BUILDER',
  LIBRARY = 'LIBRARY',
  CODE_REPO = 'CODE_REPO'
}

export interface SavedItem {
  id: string;
  type: 'PLAN' | 'BLUEPRINT';
  title: string;
  date: number;
  data: Plan | MakeBlueprint;
}