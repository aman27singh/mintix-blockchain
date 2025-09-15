# 🚂 Railway Blockchain Booking - VS Code Setup Guide

## 📋 Table of Contents
1. [Opening the Project](#opening-the-project)
2. [Installing VS Code Extensions](#installing-vs-code-extensions)
3. [Running the Application](#running-the-application)
4. [Using the Terminal](#using-the-terminal)
5. [Debugging](#debugging)
6. [Common Issues & Solutions](#common-issues--solutions)

---

## 1. 📂 Opening the Project

### Step 1: Open VS Code
```bash
# From terminal, navigate to project directory
cd /Users/aarushisingh/railway-blockchain-booking

# Open VS Code
code .
```

### Step 2: Or Open Manually
1. Launch VS Code
2. Click `File` → `Open Folder`
3. Navigate to `/Users/aarushisingh/railway-blockchain-booking`
4. Click `Open`

---

## 2. 🔧 Installing VS Code Extensions

### Required Extensions:
When you open the project, VS Code will prompt you to install recommended extensions. Click **"Install All"**.

Or install manually from Extensions panel (`Cmd+Shift+X`):
- **Solidity** - Smart contract syntax highlighting
- **Prettier** - Code formatter
- **ESLint** - JavaScript linter
- **ES7+ React Snippets** - React development helpers
- **Tailwind CSS IntelliSense** - Tailwind autocomplete
- **DotENV** - Environment file support

---

## 3. 🚀 Running the Application

### Method 1: Using VS Code Tasks (Recommended)

1. Open Command Palette: `Cmd+Shift+P`
2. Type: `Tasks: Run Task`
3. Select tasks in order:

#### Full Stack Setup:
```
1. "Install All Dependencies" (first time only)
2. "Run All Services" (starts everything)
```

### Method 2: Using Terminal Panels

Open integrated terminal: `` Ctrl+` ``

#### Terminal 1 - Blockchain:
```bash
npx hardhat node
```

#### Terminal 2 - Deploy Contracts:
```bash
npm run deploy:local
```

#### Terminal 3 - Backend:
```bash
cd backend
npm run dev
```

#### Terminal 4 - Frontend:
```bash
cd frontend
npm run dev
```

### Method 3: Using NPM Scripts Panel

1. Open VS Code's NPM Scripts panel (usually in Explorer sidebar)
2. Expand `package.json` scripts
3. Click play button next to:
   - `blockchain` - Start local blockchain
   - `deploy:local` - Deploy contracts
   - `backend:dev` - Start backend
   - `frontend:dev` - Start frontend

### Method 4: Using Run and Debug (F5)

1. Open Run and Debug panel: `Cmd+Shift+D`
2. Select configuration from dropdown:
   - **"Run Full Stack"** - Starts everything
   - **"Backend Only"** - Just the API server
   - **"Frontend Only"** - Just the web app
   - **"Deploy Contracts"** - Deploy smart contracts
3. Press `F5` or click green play button

---

## 4. 💻 Using the Terminal

### Terminal Shortcuts:
- **New Terminal**: `` Ctrl+Shift+` ``
- **Split Terminal**: `Cmd+\`
- **Switch Terminals**: `Cmd+Option+←/→`
- **Clear Terminal**: `Cmd+K`

### Running Commands:
```bash
# Install dependencies
npm install

# Compile contracts
npm run compile

# Run tests
npm test

# Add test data
node scripts/setupTestData.js

# Check running services
ps aux | grep node
```

---

## 5. 🐛 Debugging

### Setting Breakpoints:
1. Click in the gutter next to line numbers
2. Red dot appears indicating breakpoint

### Start Debugging:
1. Set breakpoints in code
2. Press `F5` or click Run → Start Debugging
3. Choose debug configuration
4. Use debug controls:
   - **Continue** (F5)
   - **Step Over** (F10)
   - **Step Into** (F11)
   - **Step Out** (Shift+F11)

### Debug Console:
- View variables and expressions
- Execute JavaScript in context
- Access via Debug Console tab

---

## 6. 🔨 Common Issues & Solutions

### Issue 1: "Cannot find module" errors
```bash
# Solution: Install dependencies
npm run install:all
```

### Issue 2: "Port already in use"
```bash
# Find process using port
lsof -i :3000  # Frontend
lsof -i :3001  # Backend
lsof -i :8545  # Blockchain

# Kill process
kill -9 [PID]
```

### Issue 3: MetaMask connection issues
1. Open Chrome/Brave browser
2. Install MetaMask extension
3. Add localhost network:
   - Network Name: `Localhost 8545`
   - RPC URL: `http://localhost:8545`
   - Chain ID: `31337`
   - Currency: `ETH`

### Issue 4: Transaction failures
```bash
# Reset MetaMask account (clears nonce)
MetaMask → Settings → Advanced → Reset Account
```

---

## 📱 Quick Start Commands

### Complete Setup (Copy & Paste):
```bash
# Terminal 1
npx hardhat node

# Terminal 2 (wait for blockchain to start)
npm run deploy:local

# Terminal 3
cd backend && npm run dev

# Terminal 4
cd frontend && npm run dev
```

### Access Points:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Blockchain RPC**: http://localhost:8545

---

## 🎯 VS Code Workspace Features

### File Explorer Shortcuts:
- `Cmd+P` - Quick file open
- `Cmd+Shift+F` - Search in files
- `Cmd+B` - Toggle sidebar
- `Cmd+J` - Toggle terminal

### Multi-Cursor Editing:
- `Option+Click` - Add cursor
- `Cmd+D` - Select next occurrence
- `Cmd+Shift+L` - Select all occurrences

### Code Navigation:
- `F12` - Go to definition
- `Option+F12` - Peek definition
- `Shift+F12` - Find all references
- `Cmd+.` - Quick fix

---

## 🚦 Project Status Indicators

✅ **Everything Working:**
- Terminal 1: Shows "Started HTTP and WebSocket JSON-RPC server"
- Terminal 2: Shows "Deployment completed successfully"
- Terminal 3: Shows "Railway Booking Backend running on port 3001"
- Terminal 4: Shows "ready - started server on 0.0.0.0:3000"

❌ **Something Wrong:**
- Red squiggly lines in code
- Terminal shows error messages
- Ports already in use warnings

---

## 💡 Pro Tips

1. **Split Editor**: Drag file tab to side for side-by-side view
2. **Zen Mode**: `Cmd+K Z` for distraction-free coding
3. **Format Document**: `Shift+Option+F` to auto-format
4. **Command Palette**: `Cmd+Shift+P` - Access all VS Code commands
5. **Source Control**: `Ctrl+Shift+G` - Git panel for version control

---

## 📞 Need Help?

### Check Logs:
1. View → Output
2. Select channel (e.g., "Tasks", "Terminal")

### Debug Console:
1. View → Debug Console
2. Check for error messages

### Problems Panel:
1. View → Problems
2. See all errors and warnings

---

## 🎉 You're Ready!

Your VS Code is now fully configured for the Railway Blockchain Booking System. 

**Start developing by:**
1. Press `F5` to run the application
2. Open http://localhost:3000 in browser
3. Connect MetaMask wallet
4. Start booking tickets!

Happy Coding! 🚂💻
