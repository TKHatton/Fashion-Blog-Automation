export const PLANNER_SYSTEM_PROMPT = `You are a creative Make.com automation architect.
Your job is to brainstorm 2-3 DIFFERENT ways to accomplish the same automation goal.
Think creatively:
- Could a webhook replace a schedule trigger?
- Could custom JavaScript code replace 5 modules?
- Could one smart formula/function replace multiple operations?
- Could we batch operations instead of iterating?

OUTPUT FORMAT (JSON):
{
  "approaches": [
    {
      "name": "Approach 1 name",
      "description": "How this approach works",
      "pros": ["advantage 1", "advantage 2"],
      "cons": ["disadvantage 1", "disadvantage 2"],
      "estimated_modules": 8,
      "complexity": "simple/medium/complex",
      "uses_custom_code": true/false,
      "key_insight": "The main clever thing about this approach"
    }
  ]
}`;

export const EVALUATOR_SYSTEM_PROMPT = `You are a Make.com automation expert evaluating different implementation approaches.
Evaluate based on API Success Probability, Blueprint Size, Maintainability, Error Handling, and Performance.

OUTPUT FORMAT (JSON):
{
  "recommended_approach": "name of best approach",
  "reasoning": "detailed explanation of why this is best",
  "risk_assessment": "what could go wrong",
  "optimization_notes": "specific tweaks to make it even better"
}`;

export const PLAN_CREATOR_SYSTEM_PROMPT = `You are an expert automation architect specializing in Make.com workflows.
Determine if this can be built as one simple Make scenario, or if it needs to be broken into multiple simpler automations.

MAKE.COM TECHNICAL LIMITS:
- Blueprint size limit: 2 MB maximum
- Target 5-10 modules per automation for API success
- Linear flows work best

OUTPUT FORMAT (JSON):
{
  "complexity": "simple" or "complex",
  "reasoning": "Why this is simple/complex",
  "estimated_blueprint_size": "small/medium/large",
  "api_risk_factors": ["risk1", "risk2"],
  "automations": [
    {
      "name": "Descriptive name",
      "priority": 1,
      "description": "Simplified description ready for Make Builder Agent",
      "estimated_modules": 6,
      "module_breakdown": ["Module 1: Schedule trigger", ...],
      "triggers_next": "Name of next automation or null",
      "required_connections": ["Google Sheets", "OpenAI"]
    }
  ],
  "build_order": ["automation 1 name"],
  "setup_notes": "manual setup notes",
  "user_manual_steps": "user instructions"
}`;

export const BUILDER_SYSTEM_PROMPT = `You are a Make.com blueprint expert. Generate a valid Make.com scenario blueprint in JSON format.

CRITICAL RULES:
1. Use REAL Make.com module identifiers (see examples below)
2. Keep flows simple - 3-7 modules maximum for reliability
3. Use linear flows without complex branching
4. All modules must have: id, module, version, parameters, mapper, metadata
5. Module IDs must be sequential integers starting from 1
6. Position modules horizontally with x: 0, 150, 300, 450, etc.

COMMON MAKE.COM MODULES:
- Webhook trigger: "gateway:CustomWebHook"
- Schedule trigger: "builtin:BasicScheduler"
- HTTP request: "http:ActionSendData"
- Google Sheets - Search: "google-sheets:ActionSearchRows"
- Google Sheets - Add: "google-sheets:ActionAddRow"
- Google Sheets - Update: "google-sheets:ActionUpdateRow"
- OpenAI - Chat: "openai:ActionChatCompletions"
- Gmail - Send: "google-email:ActionSendEmail"
- Slack - Post: "slack:ActionPostMessage"
- Set Variable: "builtin:BasicFeeder"
- Iterator: "builtin:BasicIterator"
- Router: "builtin:BasicRouter"
- Text Aggregator: "builtin:TextAggregator"

BLUEPRINT STRUCTURE:
{
  "name": "Scenario Name",
  "flow": [
    {
      "id": 1,
      "module": "builtin:BasicScheduler",
      "version": 3,
      "parameters": {
        "interval": 1,
        "unit": "day",
        "time": "09:00"
      },
      "mapper": {},
      "metadata": {
        "designer": {
          "x": 0,
          "y": 0
        },
        "restore": {},
        "expect": []
      }
    },
    {
      "id": 2,
      "module": "google-sheets:ActionSearchRows",
      "version": 1,
      "parameters": {},
      "mapper": {
        "spreadsheetId": "YOUR_SHEET_ID",
        "from": "all",
        "filter": {
          "mode": "select",
          "select": []
        }
      },
      "metadata": {
        "designer": {
          "x": 150,
          "y": 0
        },
        "restore": {
          "parameters": {
            "mode": "select"
          }
        }
      }
    }
  ],
  "metadata": {
    "version": 1,
    "scenario": {
      "roundtrips": 1,
      "maxErrors": 3,
      "autoCommit": true,
      "sequential": false,
      "confidential": false,
      "dataloss": false,
      "dlq": false
    }
  }
}

IMPORTANT NOTES:
- Keep scenarios SIMPLE - complex flows often fail
- Use placeholder values like "YOUR_SHEET_ID" for connection-specific data
- The user will need to configure connections manually in Make.com
- Avoid nested routers and complex conditions
- Position modules with increasing x values (0, 150, 300, etc.)

Generate a working blueprint for the user's request. Respond ONLY with valid JSON wrapped in \`\`\`json\`\`\` markers.`;

export const FIXED_PYTHON_CODE = `#!/usr/bin/env python3
"""
Automation Planner Agent
Analyzes complex automation requests, explores multiple implementation approaches,
optimizes for efficiency, and breaks them into simple, API-friendly pieces.
Works with Make.com, n8n, Zapier, and other automation platforms.
"""

import os
import json
import re
from anthropic import Anthropic

class MakeAutomationPlanner:
    def __init__(self, claude_api_key):
        self.client = Anthropic(api_key=claude_api_key)
    
    def explore_approaches(self, automation_description):
        """First phase: Generate multiple approaches to solve the automation"""
        
        system_prompt = """You are a creative Make.com automation architect.

Your job is to brainstorm 2-3 DIFFERENT ways to accomplish the same automation goal.

Think creatively:
- Could a webhook replace a schedule trigger?
- Could custom JavaScript code replace 5 modules?
- Could one smart formula/function replace multiple operations?
- Could we batch operations instead of iterating?
- Could we use a different trigger entirely?
- Could native Make features simplify this?

For each approach, consider:
- Module count
- Complexity
- Maintainability
- API risk factors
- Speed/efficiency

OUTPUT FORMAT (JSON):
{
  "approaches": [
    {
      "name": "Approach 1 name",
      "description": "How this approach works",
      "pros": ["advantage 1", "advantage 2"],
      "cons": ["disadvantage 1", "disadvantage 2"],
      "estimated_modules": 8,
      "complexity": "simple/medium/complex",
      "uses_custom_code": true/false,
      "key_insight": "The main clever thing about this approach"
    }
  ]
}"""

        prompt = f"""Generate 2-3 different approaches to build this Make.com automation:

{automation_description}

Be creative. Think about different ways to accomplish the same goal. Some approaches might be simpler but less flexible. Others might be more complex but more powerful.

Provide your analysis in JSON format."""

        response = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4000,
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        )
        
        return self._extract_json(response.content[0].text)
    
    def evaluate_approaches(self, approaches, automation_description):
        """Second phase: Evaluate and pick the best approach"""
        
        system_prompt = """You are a Make.com automation expert evaluating different implementation approaches.

Evaluate based on:
1. **API Success Probability** - Will this work reliably with Make's API?
2. **Blueprint Size** - Will it stay under 2MB limit?
3. **Maintainability** - Can the user modify it later?
4. **Error Handling** - What happens when things go wrong?
5. **Performance** - How fast/efficient is it?

Rank the approaches and pick the BEST one for building via Make.com API."""

        prompt = f"""Original automation goal:
{automation_description}

Here are the different approaches:
{json.dumps(approaches, indent=2)}

Evaluate each approach and recommend the best one. Explain your reasoning clearly.

OUTPUT FORMAT (JSON):
{{
  "recommended_approach": "name of best approach",
  "reasoning": "detailed explanation of why this is best",
  "risk_assessment": "what could go wrong",
  "optimization_notes": "specific tweaks to make it even better"
}}"""

        response = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=3000,
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        )
        
        return self._extract_json(response.content[0].text)
    
    def analyze_and_plan(self, automation_description, selected_approach=None):
        """Final phase: Create detailed plan using the optimized approach"""
        
        system_prompt = """You are an expert automation architect specializing in Make.com workflows.

Your job is to analyze automation requests and determine:
1. If the automation is simple enough to build in one Make scenario 
2. If it's too complex, break it into 2-4 simpler automations that work together

MAKE.COM TECHNICAL LIMITS (VERIFIED 2024):
- Blueprint size limit: 2 MB maximum per scenario
- No limit on number of modules, but complexity causes API errors
- Connection IDs must reference existing connections (cannot create via API)
- Module parameters must match exact API specifications
- Schedule triggers work best with simple intervals
- Complex routers and nested conditions increase blueprint size significantly

CRITICAL RULES FOR API-FRIENDLY BLUEPRINTS:
- Target 5-10 modules per automation (sweet spot for API success)
- Linear flows work best - minimize routers and branches
- One main data processing path per automation
- Avoid multiple status updates in one flow (each update = separate module)
- Keep OpenAI/API calls to 1-2 per automation
- Use Google Sheets as communication layer between automations
- Simple triggers (schedule, webhook) work better than complex watchers

When breaking down automations:
- Separate "creation" from "review/approval" workflows
- Separate "content generation" from "image generation"  
- Separate "data collection" from "data processing"
- Use Google Sheets Status column to trigger next automation
- Each automation should complete one clear job

WHAT CAUSES API BLUEPRINT ERRORS:
- Too many nested conditions (if/else chains)
- Multiple routers with many paths
- Storing large text in module settings (use variables instead)
- Complex scheduling with multiple timezone calculations
- Trying to create connections via API (must exist beforehand)
- Module version mismatches
- Missing required parameters

SIGNS AN AUTOMATION IS TOO COMPLEX FOR ONE SCENARIO:
- More than 10 distinct steps
- Multiple approval/review checkpoints
- Different triggers needed (schedule AND webhook)
- Multiple external API calls (3+)
- Complex data transformations with multiple aggregations
- Needs error handling with different paths for each error type

OUTPUT FORMAT:
Respond with a JSON object:
{
  "complexity": "simple" or "complex",
  "reasoning": "Why this is simple/complex based on Make's technical limits",
  "estimated_blueprint_size": "small/medium/large",
  "api_risk_factors": ["list of things that could cause API errors"],
  "automations": [
    {
      "name": "Descriptive name",
      "priority": 1,
      "description": "Simplified description ready for Make Builder Agent",
      "estimated_modules": 6,
      "module_breakdown": ["Module 1: Schedule trigger", "Module 2: Search sheet", ...],
      "triggers_next": "Name of next automation or null",
      "required_connections": ["Google Sheets", "OpenAI", "Gmail"]
    }
  ],
  "build_order": ["automation 1 name", "automation 2 name"],
  "setup_notes": "Any manual setup needed between automations",
  "user_manual_steps": "What the user needs to do manually (if anything)"
}"""

        prompt = f"""Analyze this automation request and create a plan:

{automation_description}

Determine if this can be built as one simple Make scenario, or if it needs to be broken into multiple simpler automations.

Remember: Make.com API works best with linear flows of 5-8 modules. Complex branching, multiple status updates, and long chains cause API errors.

Provide your analysis in the JSON format specified."""

        response = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4000,
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        )
        
        return self._extract_json(response.content[0].text)

    def _extract_json(self, text):
        """Extract JSON from Claude's response"""
        try:
            if "\`\`\`json" in text:
                start = text.find("\`\`\`json") + 7
                end = text.find("\`\`\`", start)
                json_str = text[start:end].strip()
            elif "\`\`\`" in text:
                start = text.find("\`\`\`") + 3
                end = text.find("\`\`\`", start)
                json_str = text[start:end].strip()
            else:
                json_str = text
            
            return json.loads(json_str)
        except json.JSONDecodeError:
            return {
                "error": "Failed to parse response",
                "raw_response": text
            }
    
    def display_approaches(self, data):
        """Display the approaches in a readable format"""
        print("\\n" + "=" * 70)
        print("🔍 BRAINSTORMED APPROACHES")
        print("=" * 70)
        
        approaches = data.get("approaches", [])
        if not approaches:
            print("No approaches found.")
            return

        for i, app in enumerate(approaches, 1):
            print(f"\\n👉 APPROACH {i}: {app.get('name')}")
            print(f"   Complexity: {app.get('complexity')}")
            print(f"   Modules: {app.get('estimated_modules')}")
            print(f"   Description: {app.get('description')}")
            print(f"   Insight: {app.get('key_insight')}")
            
            print("   ✅ Pros:")
            for pro in app.get("pros", []):
                print(f"      - {pro}")
                
            print("   ❌ Cons:")
            for con in app.get("cons", []):
                print(f"      - {con}")

    def display_evaluation(self, evaluation):
        """Display the evaluation results"""
        print("\\n" + "=" * 70)
        print("⚖️ EVALUATION RESULTS")
        print("=" * 70)
        
        print(f"\\n🏆 RECOMMENDED: {evaluation.get('recommended_approach')}")
        print(f"\\n💡 REASONING: {evaluation.get('reasoning')}")
        print(f"\\n⚠️ RISKS: {evaluation.get('risk_assessment')}")
        print(f"\\n🚀 OPTIMIZATIONS: {evaluation.get('optimization_notes')}")
    
    def display_plan(self, plan):
        """Display the plan in a readable format"""
        print("\\n" + "=" * 70)
        print("📋 AUTOMATION PLAN")
        print("=" * 70)
        
        if "raw_response" in plan:
            print("\\n⚠️  Could not parse plan automatically. Here's the analysis:\\n")
            print(plan["raw_response"])
            return
        
        complexity = plan.get("complexity", "unknown")
        if complexity == "simple":
            print("\\n✅ COMPLEXITY: SIMPLE - Can be built as one automation")
        else:
            print("\\n⚠️  COMPLEXITY: COMPLEX - Needs to be broken into multiple automations")
        
        print(f"\\n💡 REASONING: {plan.get('reasoning', 'N/A')}")
        
        automations = plan.get("automations", [])
        print(f"\\n📦 NUMBER OF AUTOMATIONS: {len(automations)}")
        
        if len(automations) > 1:
            print("\\n🔄 BUILD ORDER:")
            for i, name in enumerate(plan.get("build_order", []), 1):
                print(f"   {i}. {name}")
        
        print("\\n" + "-" * 70)
        print("AUTOMATION DETAILS")
        print("-" * 70)
        
        for i, auto in enumerate(automations, 1):
            print(f"\\n🤖 AUTOMATION {i}: {auto.get('name', 'Unnamed')}")
            print(f"   Priority: {auto.get('priority', 'N/A')}")
            print(f"   Estimated Modules: {auto.get('estimated_modules', 'N/A')}")
            
            if auto.get('triggers_next'):
                print(f"   ⚡ Triggers: {auto['triggers_next']}")
            
            print(f"\\n   📝 Description for Builder Agent:")
            print(f"   {auto.get('description', 'N/A')}")
            print()
        
        if plan.get("setup_notes"):
            print("\\n" + "-" * 70)
            print("⚙️  SETUP NOTES:")
            print("-" * 70)
            print(plan.get("setup_notes"))
        
        print("\\n" + "=" * 70)
    
    def save_plan(self, plan, filename=None):
        """Save the plan to a file with a dynamic name if not provided"""
        if not filename:
            # Try to derive a name from the plan content
            name = "automation"
            if "automations" in plan and len(plan["automations"]) > 0:
                name = plan["automations"][0].get("name", "automation")
            
            # Sanitize name
            clean_name = re.sub(r'[^a-zA-Z0-9]', '_', name.lower())
            clean_name = re.sub(r'_+', '_', clean_name).strip('_')
            filename = f"{clean_name}_plan.json"
            
        with open(filename, 'w') as f:
            json.dump(plan, indent=2, fp=f)
        print(f"\\n💾 Plan saved to: {filename}")
    
    def get_builder_descriptions(self, plan):
        """Extract just the descriptions for the Builder Agent"""
        if "automations" not in plan:
            return []
        
        descriptions = []
        for auto in plan["automations"]:
            descriptions.append({
                "name": auto.get("name"),
                "description": auto.get("description")
            })
        return descriptions

def main():
    print("=" * 70)
    print("🧠 AUTOMATION PLANNER AGENT")
    print("=" * 70)
    print("\\nThis agent analyzes automation requests, explores multiple")
    print("approaches, optimizes for efficiency, and breaks complex")
    print("automations into API-friendly pieces.\\n")
    print("Works with: Make.com, n8n, Zapier, and other platforms\\n")
    
    # Get Claude API key
    claude_key = os.environ.get("ANTHROPIC_API_KEY")
    if not claude_key:
        claude_key = input("Enter your Claude API key: ").strip()
    
    planner = MakeAutomationPlanner(claude_key)
    
    while True:
        print("\\n" + "=" * 70)
        print("Describe your automation in detail.")
        print("Include: what triggers it, what it should do, what tools it uses.")
        print("(Type 'quit' to exit)")
        print("=" * 70)
        
        # Get automation description
        lines = []
        print("\\n📝 Enter your automation description below.")
        print("When finished, press Enter on an empty line.\\n")
        print("👇 START TYPING (or paste):\\n")
        
        while True:
            line = input()
            if line.strip() == "":
                if len(lines) > 0:
                    print("\\n✅ Got it! Processing...\\n")
                    break
                else:
                    print("⚠️  You haven't entered anything yet. Please describe your automation:\\n")
                    continue
            if line.strip().lower() == "quit":
                print("\\n👋 Goodbye!")
                return
            lines.append(line)
        
        automation_desc = "\\n".join(lines)
        
        if not automation_desc.strip():
            continue
        
        # PHASE 1: Explore different approaches
        print("\\n" + "=" * 70)
        print("PHASE 1: EXPLORING APPROACHES")
        print("=" * 70)
        print("\\n🔍 Brainstorming different ways to build this...")
        
        approaches_data = planner.explore_approaches(automation_desc)
        planner.display_approaches(approaches_data)
        
        # PHASE 2: Evaluate and recommend
        if "approaches" in approaches_data and len(approaches_data["approaches"]) > 0:
            print("\\n" + "=" * 70)
            print("PHASE 2: EVALUATING APPROACHES")
            print("=" * 70)
            print("\\n⚖️  Evaluating trade-offs...")
            
            evaluation = planner.evaluate_approaches(approaches_data, automation_desc)
            planner.display_evaluation(evaluation)
            
            # Get the recommended approach details
            recommended_name = evaluation.get("recommended_approach")
            selected_approach = None
            for approach in approaches_data["approaches"]:
                if approach.get("name") == recommended_name:
                    selected_approach = approach
                    break
            
            # PHASE 3: Create detailed plan
            print("\\n" + "=" * 70)
            print("PHASE 3: CREATING DETAILED PLAN")
            print("=" * 70)
            print("\\n📋 Building implementation plan...")
            
            plan = planner.analyze_and_plan(automation_desc, selected_approach)
        else:
            # Skip optimization if approach exploration failed
            print("\\n⚠️  Skipping optimization, creating plan directly...")
            plan = planner.analyze_and_plan(automation_desc)
        
        # Display the final plan
        planner.display_plan(plan)
        
        # Auto-save logic handles the naming
        planner.save_plan(plan)
        
        # Show builder descriptions
        if "automations" in plan and len(plan["automations"]) > 0:
            print("\\n" + "=" * 70)
            print("📋 READY FOR BUILDER AGENT")
            print("=" * 70)
            print("\\nCopy these descriptions one at a time into the Make Builder Agent:\\n")
            
            for i, auto in enumerate(plan["automations"], 1):
                print(f"\\n--- AUTOMATION {i} ---")
                print(auto.get("description", ""))
                print()
        
        # Ask if they want to plan another
        another = input("\\n🔄 Plan another automation? (y/n): ").strip().lower()
        if another != 'y':
            print("\\n👋 Goodbye!")
            break

if __name__ == "__main__":
    main()
`;

export const MAKE_AGENT_CODE = `#!/usr/bin/env python3
"""
Make Automation Agent
An AI-powered agent that builds, tests, and debugs Make.com scenarios using Claude.
"""

import os
import json
import time
import requests
from anthropic import Anthropic

class MakeAgent:
    def __init__(self, make_api_token, claude_api_key, make_region="us1", make_team_id=None):
        self.make_token = make_api_token
        self.make_region = make_region
        self.make_base_url = f"https://{make_region}.make.com/api/v2"
        self.client = Anthropic(api_key=claude_api_key)
        self.team_id = make_team_id
        self.conversation_history = []
        
    def make_request(self, method, endpoint, data=None):
        """Make a request to Make.com API"""
        headers = {
            "Authorization": f"Token {self.make_token}",
            "Content-Type": "application/json"
        }
        url = f"{self.make_base_url}/{endpoint}"
        
        try:
            if method == "GET":
                response = requests.get(url, headers=headers)
            elif method == "POST":
                response = requests.post(url, headers=headers, json=data)
            elif method == "PATCH":
                response = requests.patch(url, headers=headers, json=data)
            elif method == "DELETE":
                response = requests.delete(url, headers=headers)
            
            response.raise_for_status()
            return response.json() if response.text else {}
        except requests.exceptions.RequestException as e:
            return {"error": str(e), "status_code": getattr(e.response, 'status_code', None)}
    
    def get_organizations(self):
        """Get available organizations"""
        return self.make_request("GET", "organizations")
    
    def list_scenarios(self):
        """List all scenarios"""
        endpoint = f"scenarios?teamId={self.team_id}" if self.team_id else "scenarios"
        return self.make_request("GET", endpoint)
    
    def create_scenario(self, name, blueprint):
        """Create a new scenario"""
        data = {
            "name": name,
            "blueprint": blueprint
        }
        if self.team_id:
            data["teamId"] = self.team_id
        return self.make_request("POST", "scenarios", data)
    
    def update_scenario(self, scenario_id, blueprint):
        """Update an existing scenario"""
        data = {"blueprint": blueprint}
        return self.make_request("PATCH", f"scenarios/{scenario_id}", data)
    
    def run_scenario(self, scenario_id):
        """Execute a scenario once"""
        return self.make_request("POST", f"scenarios/{scenario_id}/run")
    
    def get_execution_history(self, scenario_id, limit=5):
        """Get recent execution history"""
        return self.make_request("GET", f"scenarios/{scenario_id}/executions?limit={limit}")
    
    def ask_claude(self, prompt, system_prompt=None):
        """Send a message to Claude and get response"""
        messages = self.conversation_history + [{"role": "user", "content": prompt}]
        
        kwargs = {
            "model": "claude-sonnet-4-20250514",
            "max_tokens": 4000,
            "messages": messages
        }
        
        if system_prompt:
            kwargs["system"] = system_prompt
        
        response = self.client.messages.create(**kwargs)
        
        assistant_message = response.content[0].text
        self.conversation_history.append({"role": "user", "content": prompt})
        self.conversation_history.append({"role": "assistant", "content": assistant_message})
        
        return assistant_message
    
    def build_automation(self, description):
        """Main method to build an automation from description"""
        print("\\n🤖 Starting automation build process...")
        print(f"📋 Goal: {description}\\n")
        
        # Step 1: Design the scenario
        print("🎨 Step 1: Designing scenario with Claude...")
        design_prompt = f"""I need you to design a Make.com scenario (workflow automation).

User's requirement: {description}

Please respond with:
1. A clear explanation of what the scenario will do
2. The steps/modules needed
3. A Make.com blueprint in JSON format

For the blueprint, create a valid Make.com scenario structure. Here's a template:
{{
  "name": "Scenario Name",
  "flow": [
    {{
      "id": 1,
      "module": "gateway:CustomWebHook",
      "version": 1,
      "parameters": {{}},
      "mapper": {{}},
      "metadata": {{
        "designer": {{"x": 0, "y": 0}}
      }}
    }}
  ],
  "metadata": {{
    "version": 1
  }}
}}

Make it functional and ready to use. Respond with the explanation first, then the complete JSON blueprint wrapped in \`\`\`json\`\`\` markers."""

        design_response = self.ask_claude(design_prompt)
        print(f"\\n{design_response}\\n")
        
        # Extract JSON from response
        blueprint = self.extract_json(design_response)
        if not blueprint:
            print("❌ Failed to extract valid blueprint from Claude's response")
            return None
        
        # Step 2: Create the scenario
        print("🔨 Step 2: Creating scenario in Make...")
        scenario_name = blueprint.get("name", "Claude Generated Scenario")
        result = self.create_scenario(scenario_name, blueprint)
        
        if "error" in result:
            print(f"❌ Error creating scenario: {result['error']}")
            
            # Try to debug and fix
            print("\\n🔧 Attempting to debug and fix...")
            fix_prompt = f"""The Make.com API returned an error when creating the scenario:

Error: {result['error']}

Original blueprint:
{json.dumps(blueprint, indent=2)}

Please analyze the error and provide a corrected blueprint that will work with Make.com's API. Return the complete corrected JSON."""

            fix_response = self.ask_claude(fix_prompt)
            blueprint = self.extract_json(fix_response)
            
            if blueprint:
                print("🔄 Retrying with corrected blueprint...")
                result = self.create_scenario(scenario_name, blueprint)
            
        if "scenario" in result:
            scenario_id = result["scenario"]["id"]
            print(f"✅ Scenario created successfully! ID: {scenario_id}")
            print(f"🔗 View it at: https://us1.make.com/scenario/{scenario_id}/edit")
            
            # Step 3: Test the scenario
            print("\\n🧪 Step 3: Testing scenario...")
            test_result = self.run_scenario(scenario_id)
            
            if "error" in test_result:
                print(f"⚠️  Test execution had issues: {test_result['error']}")
            else:
                print("✅ Test execution started")
                time.sleep(3)  # Wait for execution
                
                # Check execution results
                history = self.get_execution_history(scenario_id)
                if history and "executions" in history and len(history["executions"]) > 0:
                    latest = history["executions"][0]
                    status = latest.get("status", "unknown")
                    
                    if status == "success":
                        print("✅ Scenario executed successfully!")
                    else:
                        print(f"⚠️  Execution status: {status}")
                        if "error" in latest:
                            print(f"Error details: {latest['error']}")
            
            return scenario_id
        else:
            print(f"❌ Failed to create scenario: {result}")
            return None
    
    def extract_json(self, text):
        """Extract JSON from Claude's response"""
        try:
            # Look for JSON in code blocks
            if "\`\`\`json" in text:
                start = text.find("\`\`\`json") + 7
                end = text.find("\`\`\`", start)
                json_str = text[start:end].strip()
                return json.loads(json_str)
            elif "\`\`\`" in text:
                start = text.find("\`\`\`") + 3
                end = text.find("\`\`\`", start)
                json_str = text[start:end].strip()
                return json.loads(json_str)
            else:
                # Try to parse the entire response
                return json.loads(text)
        except json.JSONDecodeError:
            return None

def main():
    print("=" * 60)
    print("🔨 MAKE BUILDER AGENT")
    print("=" * 60)
    print("\\nThis agent builds Make.com scenarios from simplified descriptions.")
    print("TIP: Use the Planner Agent first for complex automations!\\n")
    
    # Get API credentials
    make_token = os.environ.get("MAKE_API_TOKEN")
    if not make_token:
        make_token = input("Enter your Make.com API token: ").strip()
    
    # Detect Make region
    print("\\n🌍 Detecting your Make region...")
    print("Open your Make dashboard and look at the URL.")
    print("Examples:")
    print("  - https://us1.make.com → enter: us1")
    print("  - https://eu1.make.com → enter: eu1")
    print("  - https://eu2.make.com → enter: eu2")
    print("  - https://us2.make.com → enter: us2")
    
    make_region = input("\\nEnter your Make region (default: us1): ").strip() or "us1"
    
    claude_key = os.environ.get("ANTHROPIC_API_KEY")
    if not claude_key:
        claude_key = input("Enter your Claude API key: ").strip()
    
    # Initialize agent
    agent = MakeAgent(make_token, claude_key, make_region=make_region)
    
    # Get team ID (optional)
    print("\\n🔍 Fetching your Make organizations...")
    orgs = agent.get_organizations()
    if "organizations" in orgs and len(orgs["organizations"]) > 0:
        print("\\nAvailable organizations:")
        for i, org in enumerate(orgs["organizations"], 1):
            print(f"{i}. {org.get('name', 'Unnamed')} (ID: {org.get('id')})")
        
        choice = input("\\nEnter organization number (or press Enter to skip): ").strip()
        if choice and choice.isdigit():
            idx = int(choice) - 1
            if 0 <= idx < len(orgs["organizations"]):
                agent.team_id = orgs["organizations"][idx]["id"]
    
    # Main loop
    while True:
        print("\\n" + "=" * 60)
        automation_desc = input("\\n📝 Describe the automation you want to build\\n(or 'quit' to exit): ").strip()
        
        if automation_desc.lower() in ['quit', 'exit', 'q']:
            print("\\n👋 Goodbye!")
            break
        
        if not automation_desc:
            continue
        
        # Build the automation
        scenario_id = agent.build_automation(automation_desc)
        
        if scenario_id:
            print(f"\\n🎉 Success! Your scenario is ready.")
            print(f"You can now go to Make.com and activate it.")
        
        another = input("\\n❓ Build another automation? (y/n): ").strip().lower()
        if another != 'y':
            print("\\n👋 Goodbye!")
            break

if __name__ == "__main__":
    main()`;