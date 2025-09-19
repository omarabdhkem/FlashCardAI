# Design Guidelines: AI-Powered Bilingual Flashcard App

## Design Approach
**Utility-Focused Design System** - Following Material Design principles with Arabic/RTL support for educational productivity focused on biotechnology students.

## Core Design Principles
- **Bilingual-First**: Every interface element supports both Arabic and English
- **Education-Focused**: Clean, distraction-free learning environment
- **AI Integration**: Seamless chat interface with clear AI interaction patterns
- **Offline-Ready**: Clear visual indicators for online/offline states

## Color Palette
- **Primary**: 220 85% 25% (Deep Blue - knowledge/trust)
- **Secondary**: 160 60% 45% (Teal - biotechnology/science)
- **Success**: 120 50% 40% (Green - progress indicators)
- **Warning**: 45 90% 50% (Orange - offline states)
- **Surface Dark**: 220 15% 10% (Dark mode backgrounds)
- **Surface Light**: 220 10% 98% (Light mode backgrounds)

## Typography
- **Primary**: 'Inter' (Latin text, UI elements)
- **Arabic**: 'Noto Sans Arabic' (Arabic text)
- **Code/Scientific**: 'JetBrains Mono' (formulas, technical terms)

## Layout System
**Tailwind Spacing**: Consistent use of 4, 8, 16, 24 units (p-4, m-8, gap-16, space-y-24)
- 4px: Tight spacing (badges, small elements)
- 8px: Standard spacing (cards, buttons)
- 16px: Section spacing
- 24px: Page-level spacing

## Component Library

### Navigation
- **Top Navigation**: User account, language toggle, offline indicator
- **Sidebar**: Study sets, chat history, settings (collapsible on mobile)

### Content Areas
- **Flashcards**: Dual-language display with clear visual separation
  - English text: Top half, left-aligned
  - Arabic text: Bottom half, right-aligned
  - Card flip animations with Material Design motion curves

### AI Chat Interface
- **Chat Bubble Design**: 
  - User messages: Right-aligned, primary color
  - AI responses: Left-aligned, secondary color
  - Typing indicators and "thinking" states

### File Upload Zone
- **Drag-and-Drop Area**: Prominent dotted border, upload icon
- **Progress Indicators**: Linear progress bars for PDF processing
- **File Preview**: Thumbnail with processing status

### Offline Features
- **Sync Status**: Clear badges showing "Synced", "Offline Available", "Sync Pending"
- **Download Progress**: Circular progress for content downloads

## Specialized Features

### Bilingual Card Layout
- **Split Design**: 60/40 ratio (primary language gets more space)
- **Language Indicators**: Small flags or RTL/LTR icons
- **Translation Toggle**: Switch between languages with smooth transition

### Study Interface
- **Spaced Repetition**: Color-coded difficulty levels (green/yellow/red)
- **Progress Tracking**: Circular progress rings, completion percentages

### PWA Elements
- **Install Prompts**: Native-looking installation banners
- **Offline Indicators**: Toast notifications for connectivity changes

## Images
No large hero image needed. Focus on:
- **Scientific Icons**: DNA helixes, molecules, lab equipment (in flashcards)
- **Progress Illustrations**: Achievement badges, completion graphics
- **Empty States**: Friendly illustrations for no content scenarios

## Accessibility & RTL Support
- **RTL Layout**: Automatic layout flip for Arabic content
- **High Contrast**: WCAG AA compliance for text readability
- **Keyboard Navigation**: Full app navigable via keyboard
- **Screen Reader**: Proper ARIA labels for AI interactions

## Motion Design
- **Card Flips**: 300ms ease-out transitions
- **Language Switching**: Slide transitions between languages
- **Loading States**: Skeleton screens during AI processing
- **Minimal Animations**: Focus on functional feedback, not decoration