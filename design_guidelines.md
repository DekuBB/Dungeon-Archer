# Archero-Inspired Web3 Game - Design Guidelines

## 1. Brand Identity

**Purpose**: Action-packed roguelike dungeon crawler where players earn crypto tokens for completing stages on Base blockchain.

**Aesthetic Direction**: Bold/striking gaming aesthetic with web3 elements
- High contrast UI for instant readability during action
- Energetic color palette with neon accents
- Crisp, game-ready visuals that feel premium, not cheap mobile game
- Cyber-futuristic touches that bridge gaming and crypto

**Memorable Element**: Holographic token shower animation when completing dungeons

## 2. Navigation Architecture

**Root Navigation**: Stack-only with persistent floating wallet button

**Screen Flow**:
1. Splash Screen → Wallet Connection Modal (first launch)
2. Main Menu (hub)
3. Dungeon Selection
4. Gameplay Screen
5. Victory/Defeat Screen with token rewards
6. Profile/Inventory

## 3. Screen-by-Screen Specifications

### Splash Screen
- **Purpose**: App loading and branding
- **Layout**: 
  - Full-screen splash icon centered
  - No header
  - Top inset: none, Bottom inset: none
- **Components**: Animated splash icon with subtle pulse effect

### Wallet Connection Modal (Native Modal)
- **Purpose**: Connect WalletConnect (base.app) or Farcaster authentication
- **Layout**:
  - Custom header: "Connect Wallet" title, X close button (top-right)
  - Scrollable content area
  - Top inset: insets.top + Spacing.xl, Bottom inset: insets.bottom + Spacing.xl
- **Components**:
  - Platform detection (shows relevant options based on base.app vs farcaster.xyz)
  - Large wallet option cards (WalletConnect logo, "Connect Wallet" label for base.app)
  - Large Farcaster option card (Farcaster logo, "Sign in with Farcaster" for farcaster.xyz)
  - Each card: Icon, provider name, chevron right icon
  - Visual feedback on press

### Main Menu
- **Purpose**: Game hub and navigation
- **Layout**:
  - Transparent header with token balance (top-right), profile avatar (top-left)
  - Non-scrollable content area with vertically stacked action cards
  - Floating wallet address pill (bottom-left, showing truncated address)
  - Top inset: headerHeight + Spacing.xl, Bottom inset: insets.bottom + Spacing.xl
- **Components**:
  - Hero area: Player character illustration
  - Primary CTA: "Start Dungeon" button (large, prominent)
  - Secondary buttons: "Inventory", "Leaderboard", "Settings" (grid layout)
  - Token balance display (animated counter)

### Dungeon Selection
- **Purpose**: Choose difficulty and stage
- **Layout**:
  - Default navigation header with back button (left), title: "Select Dungeon"
  - Scrollable list
  - Top inset: Spacing.xl, Bottom inset: insets.bottom + Spacing.xl
- **Components**:
  - Dungeon cards showing:
    - Difficulty badge (Easy/Medium/Hard)
    - Stage number
    - Token reward amount
    - "Locked" overlay for unavailable stages
  - Each card has press feedback with scale animation

### Gameplay Screen
- **Purpose**: Active dungeon gameplay
- **Layout**:
  - No header (fullscreen game canvas)
  - HUD overlay with health bar (top-left), token counter (top-right), pause button (top-right corner)
  - Floating joystick (bottom-left) and ability buttons (bottom-right)
  - Top inset: insets.top + Spacing.md, Bottom inset: insets.bottom + Spacing.md
- **Components**:
  - Game canvas (renders character, enemies, projectiles)
  - Semi-transparent HUD elements
  - Pause modal (triggered by pause button)

### Victory/Defeat Screen (Native Modal)
- **Purpose**: Show results and token rewards
- **Layout**:
  - Custom header: "Victory!" or "Defeated" title, X close button
  - Scrollable content
  - Action buttons at bottom (fixed position)
  - Top inset: insets.top + Spacing.xl, Bottom inset: insets.bottom + Spacing.xl
- **Components**:
  - Result illustration (victory-hero.png or defeat.png)
  - Token reward animation (falling tokens effect)
  - Stats summary (enemies defeated, time, accuracy)
  - Primary button: "Claim Rewards" (Victory) or "Try Again" (Defeat)
  - Secondary button: "Return to Menu"

### Profile/Inventory
- **Purpose**: View stats and collected items
- **Layout**:
  - Default header with back button, title: "Profile"
  - Scrollable content
  - Top inset: Spacing.xl, Bottom inset: insets.bottom + Spacing.xl
- **Components**:
  - Profile card: Avatar, username, total tokens earned, dungeons completed
  - Equipment grid showing owned items
  - Disconnect wallet button (bottom, danger color)

## 4. Color Palette

```
Primary: #6C63FF (vibrant purple-blue, energetic)
Primary Dark: #4C45E0 (for pressed states)
Secondary: #00F5D4 (neon cyan, futuristic accent)
Background: #0A0E27 (deep space navy)
Surface: #1A1F3A (elevated dark blue)
Surface Light: #252B4A (lighter elevation)
Text Primary: #FFFFFF (pure white)
Text Secondary: #A0A8C0 (muted blue-gray)
Success: #00FF88 (bright green for rewards)
Danger: #FF3366 (hot pink-red for damage/warnings)
Warning: #FFB800 (gold for locked/premium)
```

## 5. Typography

**Font**: Google Font "Rajdhani" (futuristic, gaming-ready, highly legible)
**Fallback**: System font "SF Pro Display" (iOS), "Roboto" (Android)

**Type Scale**:
- Hero: 48px, Bold (main menu title)
- H1: 32px, Bold (screen titles)
- H2: 24px, SemiBold (card titles)
- Body: 16px, Medium (descriptions)
- Small: 14px, Regular (labels)
- Caption: 12px, Medium (hints, secondary info)

## 6. Design System

**Touch Feedback**: Scale down to 0.95 on press for all buttons/cards
**Floating Action Buttons**: Use shadow (offset: 0,2, opacity: 0.10, radius: 2)
**Borders**: 2px rounded borders on cards with Surface Light color
**Border Radius**: 16px (cards), 12px (buttons), 24px (pills)

## 7. Assets to Generate

**icon.png**: Game logo with archer character silhouette on gradient background (purple to cyan)  
*WHERE USED*: App icon, browser tab favicon

**splash-icon.png**: Larger version of icon with glow effect  
*WHERE USED*: Splash screen center

**player-character.png**: Heroic archer character in action pose, front-facing  
*WHERE USED*: Main menu hero area, profile avatar default

**dungeon-background-1.png**: Dark cave environment with crystals  
*WHERE USED*: Gameplay screen background (Easy dungeons)

**dungeon-background-2.png**: Volcanic ruins with lava  
*WHERE USED*: Gameplay screen background (Medium dungeons)

**dungeon-background-3.png**: Celestial void with floating platforms  
*WHERE USED*: Gameplay screen background (Hard dungeons)

**victory-hero.png**: Character in triumphant pose with token shower  
*WHERE USED*: Victory modal center

**defeat.png**: Character kneeling, subtle and respectful  
*WHERE USED*: Defeat modal center

**token-icon.png**: Shiny crypto token coin with Base logo  
*WHERE USED*: Token counters throughout app, reward animations

**locked-dungeon.png**: Lock icon overlay for unavailable stages  
*WHERE USED*: Dungeon selection cards (locked state)

**empty-inventory.png**: Open treasure chest, empty inside  
*WHERE USED*: Profile/Inventory screen when no items collected