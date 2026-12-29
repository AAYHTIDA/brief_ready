# BriefReady - Command Reference

## 🚀 Essential Commands

### Initial Setup (Run Once)
```bash
# Navigate to project directory
cd c:\Users\hp\Desktop\hhh

# Install all dependencies
npm install
```

---

## 🔧 Development Commands

### Start Development Server
```bash
npm run dev
```
**Output:** Server starts on http://localhost:5173/  
**Use:** Active development with hot reload

### Run Tests
```bash
npm test
```
**Output:** 32 tests should pass  
**Use:** Verify functionality after changes

### Run Tests in Watch Mode
```bash
npm test -- --watch
```
**Use:** Continuous testing during development

### Build for Production
```bash
npm run build
```
**Output:** Optimized files in `dist/` folder  
**Use:** Prepare for deployment

### Preview Production Build
```bash
npm run preview
```
**Use:** Test production build locally

### Run Linter
```bash
npm run lint
```
**Use:** Check code quality and style

---

## 📊 Verification Commands

### Check Node.js Version
```bash
node --version
```
**Required:** v18.0.0 or higher

### Check npm Version
```bash
npm --version
```
**Required:** v9.0.0 or higher

### Verify TypeScript Compilation
```bash
npx tsc --noEmit
```
**Expected:** No errors (should exit cleanly)

### Count Files
```bash
Get-ChildItem -Recurse -File | Measure-Object | Select-Object Count
```
**Expected:** 42 files

### Check Package Installation
```bash
npm list --depth=0
```
**Expected:** All dependencies listed without errors

---

## 🧹 Maintenance Commands

### Clean Install (If Issues)
```bash
# Remove existing installations
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Fresh install
npm install
```

### Update Dependencies (Careful!)
```bash
# Check for updates
npm outdated

# Update specific package
npm update <package-name>
```

### Clear Build Cache
```bash
# Remove build artifacts
Remove-Item -Recurse -Force dist

# Rebuild
npm run build
```

---

## 📁 Project Management Commands

### View Project Structure
```bash
tree /F /A
```
**Use:** See complete file tree

### Count Lines of Code
```bash
Get-ChildItem -Recurse -Include *.tsx,*.ts | Get-Content | Measure-Object -Line
```
**Use:** Track project size

### Find Component Files
```bash
Get-ChildItem -Recurse -Filter "*.tsx" | Select-Object Name, Directory
```

### Search for Text in Files
```bash
Select-String -Path "src/**/*.tsx" -Pattern "yourSearchTerm"
```

---

## 🔍 Debugging Commands

### Check Port Usage (If 5173 is busy)
```bash
netstat -ano | findstr :5173
```

### Kill Process on Port 5173
```bash
# Find PID from above command, then:
taskkill /PID <process_id> /F
```

### Start on Different Port
```bash
npm run dev -- --port 3000
```

### View Detailed Build Output
```bash
npm run build -- --debug
```

---

## 🧪 Testing Commands

### Run Specific Test File
```bash
npm test -- requestValidation.test.ts
```

### Run Tests with Coverage
```bash
npm test -- --coverage
```

### Run Tests in UI Mode
```bash
npm test -- --ui
```

---

## 📦 Dependency Management

### Install New Package
```bash
npm install <package-name>
```

### Install Dev Dependency
```bash
npm install --save-dev <package-name>
```

### Remove Package
```bash
npm uninstall <package-name>
```

### Check Package Info
```bash
npm info <package-name>
```

---

## 🚨 Troubleshooting Commands

### If npm install fails:
```bash
# Clear npm cache
npm cache clean --force

# Try installing again
npm install
```

### If tests fail:
```bash
# Clean install
Remove-Item -Recurse -Force node_modules
npm install

# Run tests
npm test
```

### If dev server won't start:
```bash
# Check if port is in use
netstat -ano | findstr :5173

# Kill the process or use different port
npm run dev -- --port 3000
```

### If TypeScript errors:
```bash
# Check configuration
npx tsc --showConfig

# Verify strict mode is working
npx tsc --noEmit
```

---

## 📝 Git Commands (If Using Version Control)

### Initialize Repository
```bash
git init
```

### Stage All Files
```bash
git add .
```

### Commit Changes
```bash
git commit -m "Phase 1 complete: UI & Request Intake"
```

### View Status
```bash
git status
```

### View Commit History
```bash
git log --oneline
```

---

## 🎯 Quick Command Sequences

### Full Setup from Scratch
```bash
cd c:\Users\hp\Desktop\hhh
npm install
npm test
npm run dev
```

### Verify Everything Works
```bash
npm test          # Should show 32 passing tests
npx tsc --noEmit  # Should have no errors
npm run build     # Should build successfully
```

### Development Session Start
```bash
cd c:\Users\hp\Desktop\hhh
npm run dev
# In another terminal:
npm test -- --watch
```

---

## 📚 Information Commands

### View Package Scripts
```bash
npm run
```

### View Package Info
```bash
npm info briefready
```

### View Installed Version
```bash
npm list react
npm list typescript
npm list vite
```

---

## 🔧 Configuration Commands

### Open VSCode (If Installed)
```bash
code .
```

### Create New Component (Manual)
```bash
New-Item -Path "src/components/newFolder/NewComponent.tsx" -ItemType File
```

---

## ⚡ PowerShell Aliases

### Add to Profile for Quick Access
```powershell
# Edit PowerShell profile
notepad $PROFILE

# Add these lines:
function brief { Set-Location "c:\Users\hp\Desktop\hhh" }
function brief-dev { cd c:\Users\hp\Desktop\hhh; npm run dev }
function brief-test { cd c:\Users\hp\Desktop\hhh; npm test }
```

### After Adding Aliases
```powershell
brief       # Jump to project
brief-dev   # Start dev server
brief-test  # Run tests
```

---

## 📊 Status Check Command

### Complete Project Health Check
```bash
Write-Host "=== BriefReady Status Check ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "File Count:" -ForegroundColor Yellow
Get-ChildItem -Recurse -File | Measure-Object | Select-Object Count
Write-Host ""
Write-Host "Running Tests..." -ForegroundColor Yellow
npm test
Write-Host ""
Write-Host "TypeScript Check..." -ForegroundColor Yellow
npx tsc --noEmit
Write-Host ""
Write-Host "Build Check..." -ForegroundColor Yellow
npm run build
Write-Host ""
Write-Host "=== All Checks Complete ===" -ForegroundColor Green
```

---

## 🎓 Learning Commands

### Generate Dependency Tree
```bash
npm list --depth=1
```

### View Bundle Size Analysis
```bash
npm run build
npx vite-bundle-visualizer
```

### Generate Documentation
```bash
npx typedoc src
```

---

**Command Reference Complete**  
**Last Updated:** January 2025  
**Project:** BriefReady Phase 1
