# ⚠️ IMPORTANT: Server Restart Required

After adding or updating your `.env.local` file, you **MUST** restart your Next.js development server for the changes to take effect.

## Steps to Fix the "Gemini API service is unavailable" Error:

1. **Stop the current server:**
   - Press `Ctrl + C` in the terminal where `npm run dev` is running
   - Wait for the server to fully stop

2. **Start the server again:**
   ```bash
   npm run dev
   ```

3. **Verify the API key is loaded:**
   - Check your terminal/console logs
   - You should see: `Gemini API Key loaded: AIzaSyD...`
   - If you don't see this, the environment variable wasn't loaded

4. **Test the application:**
   - Try synthesizing a problem again
   - The error should be resolved

## If the error persists:

1. **Verify your .env.local file:**
   - Location: Root directory of your project (same level as `package.json`)
   - Content: `GEMINI_API_KEY=your_actual_api_key_here`
   - No spaces around the `=` sign
   - No quotes needed

2. **Check if the API key is valid:**
   - Visit: https://makersuite.google.com/app/apikey
   - Verify your API key is active
   - Try regenerating it if needed

3. **Try a different model:**
   - Add to `.env.local`: `GEMINI_MODEL=gemini-pro`
   - Restart the server again

## Troubleshooting:

- **Windows:** Make sure `.env.local` is saved with proper encoding (UTF-8)
- **File location:** The `.env.local` file must be in the project root, not in any subdirectory
- **File name:** Must be exactly `.env.local` (with the dot at the beginning)

