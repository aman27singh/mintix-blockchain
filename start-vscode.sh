#!/bin/bash

# Railway Blockchain Booking - VS Code Startup Script
echo "🚂 Railway Blockchain Booking System"
echo "====================================="
echo ""

# Check if VS Code is installed
if ! command -v code &> /dev/null; then
    echo "❌ VS Code is not installed or not in PATH"
    echo "Please install VS Code from: https://code.visualstudio.com/"
    exit 1
fi

# Open project in VS Code
echo "📂 Opening project in VS Code..."
code /Users/aarushisingh/railway-blockchain-booking

echo ""
echo "✅ VS Code opened!"
echo ""
echo "🚀 Quick Start Instructions:"
echo "1. In VS Code, press Cmd+Shift+P to open Command Palette"
echo "2. Type 'Tasks: Run Task' and select it"
echo "3. Choose 'Run All Services' to start everything"
echo ""
echo "Or use the terminal (Ctrl+\`) and run:"
echo "  Terminal 1: npx hardhat node"
echo "  Terminal 2: npm run deploy:local"
echo "  Terminal 3: cd backend && npm run dev"
echo "  Terminal 4: cd frontend && npm run dev"
echo ""
echo "📖 Full guide available in VS_CODE_GUIDE.md"
echo ""
echo "Happy coding! 🎉"
