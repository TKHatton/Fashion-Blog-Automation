<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set up your API keys in [.env.local](.env.local):
   - `CLAUDE_API_KEY` - Your Anthropic Claude API key for planning and reasoning
   - `OPENAI_API_KEY` - Your OpenAI API key for blueprint generation
   - `MAKE_API_KEY` - Your Make.com API key for scenario management
   - `MAKE_BASE_URL` - Make.com API base URL (default: https://us1.make.com/api/v2)
3. Run the app:
   `npm run dev`
