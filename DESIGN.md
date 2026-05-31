---
version: alpha
name: Pollock
description: >-
  A Japanese IT solutions and human capital company that creates meaningful career opportunities through vibrant,
  playful design and data-driven business transformation.
logo:
  src: https://pollock.co.jp/wp/wp-content/themes/public/img/common/logo.png
colors:
  surface: '#ffffff'
  surface-dim: '#f8f9fa'
  surface-bright: '#ffffff'
  surface-container-lowest: '#fafafa'
  surface-container-low: '#f0f0f0'
  surface-container: '#e9ecef'
  surface-container-high: '#e0e0e0'
  surface-container-highest: '#cccccc'
  on-surface: '#000000'
  on-surface-variant: '#434343'
  inverse-surface: '#1a1a1a'
  inverse-on-surface: '#ffffff'
  outline: '#b2b2b2'
  outline-variant: '#c8c8c8'
  surface-tint: '#ffae00'
  primary: '#ffc800'
  on-primary: '#ffffff'
  primary-container: '#ffe4cc'
  on-primary-container: '#663300'
  inverse-primary: '#ffb380'
  secondary: '#0693e3'
  on-secondary: '#ffffff'
  secondary-container: '#cce5ff'
  on-secondary-container: '#003d99'
  tertiary: '#9b51e0'
  on-tertiary: '#ffffff'
  tertiary-container: '#f0d9ff'
  on-tertiary-container: '#4a0099'
  error: '#cf2e2e'
  on-error: '#ffffff'
  error-container: '#ffcccc'
  on-error-container: '#660000'
  primary-fixed: '#ffe4cc'
  primary-fixed-dim: '#ffb380'
  on-primary-fixed: '#330000'
  on-primary-fixed-variant: '#663300'
  secondary-fixed: '#cce5ff'
  secondary-fixed-dim: '#99c7ff'
  on-secondary-fixed: '#001a4d'
  on-secondary-fixed-variant: '#003d99'
  tertiary-fixed: '#f0d9ff'
  tertiary-fixed-dim: '#d9b3ff'
  on-tertiary-fixed: '#330066'
  on-tertiary-fixed-variant: '#4a0099'
  background: '#ffffff'
  on-background: '#000000'
  surface-variant: '#f0f0f0'
typography:
  display:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 60px
    fontWeight: '700'
    lineHeight: 68px
    letterSpacing: '-0.04em'
  headline-lg:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: '-0.02em'
  headline-md:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
    letterSpacing: '-0.01em'
  title-lg:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: 0em
  body-lg:
    fontFamily: Noto Sans JP, sans-serif
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: 0em
  body-md:
    fontFamily: Noto Sans JP, sans-serif
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  label-md:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Lexend, Noto Sans JP, sans-serif
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 24px
  container-max: 1400px
elevation:
  sm: 0 1px 2px rgba(0, 0, 0, 0.06)
  md: 0 3px 8px rgba(0, 0, 0, 0.15)
  lg: 0 16px 40px rgba(0, 0, 0, 0.12)
layout:
  containerMaxWidth: 1400px
  gridColumns: 12
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.lg}'
    padding: 10px 14px
    height: 40px
    fontSize: 14px
    fontWeight: '600'
  button-primary-hover:
    backgroundColor: '#ff8533'
    textColor: '{colors.on-primary}'
    transition: background-color 200ms ease-in-out
  button-secondary:
    backgroundColor: transparent
    textColor: '{colors.primary}'
    typography: '{typography.label-md}'
    rounded: '{rounded.lg}'
    padding: 10px 14px
    height: 40px
    border: 2px solid {colors.primary}
  button-secondary-hover:
    backgroundColor: '{colors.primary-container}'
    textColor: '{colors.on-primary-container}'
    transition: all 200ms ease-in-out
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.xl}'
    padding: '{spacing.md}'
    boxShadow: '{elevation.md}'
    border: 1px solid {colors.outline-variant}
  card-hover:
    backgroundColor: '{colors.surface-container-low}'
    boxShadow: '{elevation.lg}'
    transition: all 200ms ease-in-out
  input-field:
    backgroundColor: '{colors.surface-container-low}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.DEFAULT}'
    padding: '{spacing.sm}'
    border: 1px solid {colors.outline-variant}
  input-field-focus:
    borderColor: '{colors.primary}'
    boxShadow: 0 0 0 3px rgba(255, 105, 0, 0.1)
    transition: all 150ms ease-in-out
  list-item:
    backgroundColor: transparent
    rounded: '{rounded.md}'
    padding: '{spacing.sm}'
    textColor: '{colors.on-surface}'
  list-item-hover:
    backgroundColor: '{colors.surface-container-high}'
    textColor: '{colors.primary}'
    transition: all 150ms ease-in-out
  badge:
    backgroundColor: '{colors.tertiary-container}'
    textColor: '{colors.on-tertiary-container}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.full}'
    padding: 4px 12px
    display: inline-block
  badge-primary:
    backgroundColor: '{colors.primary-container}'
    textColor: '{colors.on-primary-container}'
  header:
    backgroundColor: '{colors.surface}'
    padding: 25px 40px
    boxShadow: '{elevation.sm}'
    borderRadius: 0 0 20px 20px
---

## Overview

Pollock is a Japanese IT solutions and human capital company that transforms career creation through vibrant, playful design and data-driven business transformation. The brand embodies 'Energetic Optimism'—a design philosophy that celebrates human potential through bold, warm color accents (particularly luminous orange #ff6900), friendly geometric illustrations, and a clean, modern interface. The aesthetic is simultaneously professional and approachable, avoiding corporate sterility by infusing every interaction with personality and warmth. The emotional response is one of possibility and forward momentum: users feel empowered to take action, whether exploring career opportunities or understanding business solutions.

The brand voice is conversational yet authoritative, speaking directly to ambitious professionals and forward-thinking enterprises. Pollock uses clear, direct language without corporate jargon, favoring concrete examples over abstract promises. The vocabulary emphasizes 'creation' (天職を創造する—creating your true calling), 'challenge' (チャレンジ), and 'data-driven insight' (Data生まれた挑戦). Example sentence in Pollock's voice: 'Your next challenge starts here—explore roles that match your ambition, backed by real hiring data.'

## Colors

The Pollock color system centers on a warm, energetic primary accent—luminous orange (#ff6900)—that appears on all primary CTAs, key navigation elements, and brand-defining interactive states. This orange is the signature color that makes Pollock instantly recognizable and drives user attention toward action. Secondary accents include a vibrant cyan-blue (#0693e3) for supporting information and data visualization, and a rich purple (#9b51e0) for tertiary highlights and status indicators. The error state uses a vivid red (#cf2e2e) for critical warnings. The surface stack is built on pure white (#ffffff) backgrounds with a carefully calibrated gray hierarchy: surface-container-low (#f0f0f0) for subtle section separation, surface-container (#e9ecef) for card backgrounds, and surface-container

## Typography

The Pollock type system pairs Lexend (a geometric, friendly sans-serif from Google Fonts) for headlines and UI labels with Noto Sans JP for body text and Japanese content, creating a dual-language hierarchy that feels cohesive yet distinct. Lexend's generous letter-spacing and open letterforms reinforce the brand's optimistic, approachable personality, while Noto Sans JP's clarity ensures legibility at all sizes. Display (60px, 700 weight, -0.04em letter-spacing) is reserved for hero statements like '天職を創造する' and sets an aspirational tone. Headline-lg (40px, 600 weight) anchors section introductions. Body-md (16px, 400 weight, 24px line-height) is the workhorse for content blocks and maintains 1.5 line-height for comfortable reading. Labels use Lexend at 14px with 0.01em letter-spacing to

## Layout

Pollock uses a fluid 12-column grid with a maximum container width of 1400px, allowing content to breathe on large screens while maintaining focus on medium devices. The spacing scale is semantic and hierarchical: unit (8px) forms the baseline, with sm (12px) for tight component spacing, md (24px) for section gutters and card padding, lg (40px) for major section separation, and xl (64px) for hero-to-content transitions. The gutter (24px) is applied consistently to left/right margins, creating a 48px total horizontal padding on desktop. White-space is generous—sections are separated by lg spacing (40px) vertically to create visual rhythm and prevent cognitive overload. Cards and containers use md padding (24px) internally, with lg spacing between card groups. This rhythm reinforces the bran

## Elevation & Depth

Depth in Pollock is conveyed through a subtle shadow hierarchy and strategic use of layering, avoiding heavy drop-shadows that would feel dated. Level 1 (Base/Surface) has no shadow—pure white background at #ffffff. Level 2 (Standard Cards & Containers) uses elevation.md: 0 3px 8px rgba(0, 0, 0, 0.15), creating a soft, barely-perceptible lift that separates content from the background. Level 3 (Elevated Cards, Modals, Hover States) uses elevation.lg: 0 16px 40px rgba(0, 0, 0, 0.12), a larger blur radius (40px) that creates atmospheric depth without harsh shadows. On hover, cards transition fro

## Shapes

Pollock employs 'Soft-Technical Geometry'—a shape philosophy that balances precision with approachability. Buttons and interactive elements use rounded.lg (1rem / 16px) for a friendly, modern feel that avoids sharp corners without appearing overly rounded. Cards and containers use rounded.xl (1.5rem / 24px) to create a softer, more inviting appearance. Input fields use rounded.DEFAULT (0.5rem / 8px) for a more restrained, functional look that signals form-like behavior. Badges and pills use rounded.full (9999px) for maximum roundness, emphasizing their role as lightweight, non-intrusive labels

## Components

### Action Elements
Buttons are the primary interaction driver in Pollock. The button-primary component uses the signature orange (#ff6900) background with white text, 14px Lexend at 600 weight, 10px vertical / 14px horizontal padding, and a 40px height for touch-friendly targets. On hover (button-primary-hover), the background shifts to #ff8533 (a slightly lighter orange) over 200ms, providing clear feedback without a shadow. The button-secondary variant uses a transparent background with a 2px solid orange border and orange text, allowing for visual hierarchy when multiple CTAs are present. On hover, secondary buttons fill with primary-container (#ffe4cc) and shift text to on-primary-container (#663300), creating a smooth transition. All buttons use rounded.lg (1rem) for consistency.

##

## Do's and Don'ts

**Do**
- Do use the primary orange (#ff6900) on all primary CTAs and key interactive elements—it is the signature brand color and should be immediately recognizable.
- Do maintain generous white-space using the lg spacing token (40px) between major sections to reinforce the brand's optimistic, unhurried aesthetic.
- Do pair Lexend headlines with Noto Sans JP body text to create a cohesive dual-language hierarchy that feels both modern and approachable.
- Do apply elevation.md (0 3px 8px rgba(0, 0, 0, 0.15)) to cards and containers for subtle depth without heavy shadows that would feel dated.
- Do use rounded.lg (1rem) on buttons and rounded.full (9999px) on badges to create visual hierarchy through shape—more interactive elements are rounder.

**Don't**
- Don't use the primary orange on secondary or tertiary elements—reserve it exclusively for primary CTAs and key brand moments to maintain visual focus.
- Don't apply heavy drop-shadows (e.g., 0 16px 40px with high opacity) to standard cards; use elevation.md instead for a modern, clean appearance.
- Don't mix Lexend and Noto Sans JP randomly; use Lexend for headlines and UI labels, Noto Sans JP for body content and Japanese text.
- Don't reduce padding or spacing below the sm token (12px) for interactive elements—maintain touch-friendly targets and breathing room.
- Don't use pure black (#000000) text on primary orange backgrounds; always use white (on-primary: #ffffff) for maximum contrast and accessibility.
