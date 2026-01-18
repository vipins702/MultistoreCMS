# Table Relationship Explanation

## 🗂️ Two Separate Tables:

### 1. **LLMModel** Table (Model Library)
**Purpose:** Stores the list of ALL available AI models

**Example Data:**
```
| id   | provider | modelId           | displayName        | category |
|------|----------|-------------------|--------------------|----------|
| 1    | google   | gemini-1.5-flash  | Gemini 1.5 Flash  | text     |
| 2    | google   | gemini-1.5-pro    | Gemini 1.5 Pro    | text     |
| 3    | openai   | gpt-4o            | GPT-4o            | text     |
| 4    | openai   | dall-e-3          | DALL-E 3          | image    |
```

**Usage:** Powers the DROPDOWN menus in the UI

---

### 2. **SystemSetting** Table (Your Configuration)
**Purpose:** Stores YOUR selected settings (API keys + chosen models)

**Example Data:**
```
| id  | key                  | value               | group |
|-----|----------------------|---------------------|-------|
| 1   | GEMINI_API_KEY       | AIza....            | ai    |
| 2   | GEMINI_MODEL_TEXT    | gemini-1.5-flash    | ai    |
| 3   | OPENAI_API_KEY       | sk-...              | ai    |
| 4   | OPENAI_MODEL_TEXT    | gpt-4o              | ai    |
```

**Usage:** Stores what YOU configured

---

## 🔄 How They Work Together:

### Step 1: User Opens AI Configuration Page
```
UI loads LLMModel table → Shows dropdown with all Google models:
  - Gemini 2.0 Flash (Experimental)
  - Gemini 1.5 Pro
  - Gemini 1.5 Flash  ← Currently selected
```

### Step 2: User Selects a Model
```
User clicks dropdown → Selects "Gemini 2.0 Flash"
```

### Step 3: Save Button Clicked
```
SystemSetting table updated:
GEMINI_MODEL_TEXT = "gemini-2.0-flash-exp" (the modelId)
```

### Step 4: Application Uses the Setting
```
When generating images/text:
1. Read from SystemSetting: GEMINI_MODEL_TEXT = "gemini-2.0-flash-exp"
2. Use that model ID in API calls
```

---

## ❓ Why Two Tables?

### LLMModel Table (Options/Catalog)
- Contains ALL available models across all providers
- Easy to add new models without code changes
- Includes pricing, features, context windows
- **Think of it as a "Menu" of available options**

### SystemSetting Table (Selections/Preferences)
- Contains ONLY what you've configured
- Your API keys (sensitive data)
- Your chosen models from the menu
- **Think of it as "Your Order" from the menu**

---

## 🔧 Current Issue: Dropdown Empty

The dropdown is empty because the React app can't access `LLMModel` table yet.

### Fix:
1. **Restart your development server** (this will regenerate Prisma client)
2. The API at `/api/llm-models` should then return the 12 models
3. The dropdown will populate automatically

### Quick Test:
After restarting, try accessing:
```
http://localhost:3000/api/llm-models?activeOnly=true
```

You should see JSON with all 12 models.

---

## 📝 Example Flow:

**User Journey:**
1. Go to AI Configuration page
2. See dropdown with: "Gemini 1.5 Flash", "Gemini 2.0 Flash", "GPT-4o", etc.
3. Select "Gemini 1.5 Flash"
4. Click "Save"
5. SystemSetting gets: `GEMINI_MODEL_TEXT = "gemini-1.5-flash"`
6. When app needs to generate an image:
   - Reads SystemSetting
   - Gets "gemini-1.5-flash"
   - Calls Google API with that model

**Data Flow:**
```
LLMModel (available options)
    ↓
 Dropdown UI
    ↓
 User selects
    ↓
SystemSetting (saves selection)
    ↓
Application reads
    ↓
API calls made with correct model
```

---

## ✅ Summary:

| Aspect | LLMModel Table | SystemSetting Table |
|--------|----------------|---------------------|
| **Purpose** | Available models | Your configuration |
| **Managed by** | Admin/Platform | User selection |
| **Changes** | Rarely (new models) | Frequently (settings) |
| **Contains** | Model catalog | API keys + selections |
| **Think of as** | Restaurant menu | Your order |

**They're connected conceptually but SEPARATE in the database!**
