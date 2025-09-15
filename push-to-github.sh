#!/bin/bash

# Replace these with your actual GitHub username and repository name
GITHUB_USERNAME="aman27singh"
REPO_NAME="railway-blockchain-booking"

echo "Setting up GitHub remote..."
echo "Please replace YOUR_GITHUB_USERNAME with your actual GitHub username"
echo ""
echo "Run ONE of these commands based on your preference:"
echo ""
echo "For HTTPS (recommended - uses GitHub token/password):"
echo "git remote add origin https://github.com/${GITHUB_USERNAME}/${REPO_NAME}.git"
echo ""
echo "For SSH (requires SSH key setup):"
echo "git remote add origin git@github.com:${GITHUB_USERNAME}/${REPO_NAME}.git"
echo ""
echo "Then push your code:"
echo "git push -u origin main"
echo ""
echo "If you get an error about 'main' branch, try:"
echo "git branch -M main"
echo "git push -u origin main"
