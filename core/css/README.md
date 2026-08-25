# Core Styles

This folder contains framework-level CSS for the animated lower thirds system.

## Active Files

### modular-shell.css
- **Status**: ✅ ACTIVE
- **Used by**: Browser-source modular system (`browser-source-modular.html`)
- **Purpose**: Shell styles for slot rendering and layout
- **Scope**: Framework-level, reusable across components

## Legacy/Archived Files

### control-shell.css.legacy
- **Status**: ❌ LEGACY/UNUSED
- **Purpose**: Generic shell stylesheet (appears to be from early prototype phase)
- **Used by**: None (no active references)
- **Note**: Archived with `.legacy` extension to avoid confusion. Can be deleted if no historical value needed.

## CSS Architecture

For a complete overview of CSS layering, separation of concerns, and refactoring strategies, see [CSS-ARCHITECTURE.md](../CSS-ARCHITECTURE.md).

## Notes

- Framework CSS should remain minimal and generic
- Component-specific styles belong in component CSS files (e.g., `plugins/components/*/control-panel/panel.css`)
- Theme CSS should contain token/variable definitions only, not component-specific rules
