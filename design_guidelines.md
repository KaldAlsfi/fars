# Design Guidelines: Dynamic Oracle Reporting & Procedure Execution Platform

## Design Approach

**Selected Approach**: Design System (Material Design + Data-Focused Enhancements)

**Justification**: This enterprise admin dashboard prioritizes functionality, data management, and operational efficiency over aesthetic differentiation. The application is information-dense with complex data tables, forms, and configuration panels. Material Design provides the robust, tested component patterns needed for data-heavy enterprise applications while maintaining professional polish.

**Key Design Principles**:
- Clarity over decoration: Every element serves a functional purpose
- Scannable hierarchy: Users should quickly locate reports, procedures, and settings
- Data-first presentation: Tables and forms are the heroes, UI chrome supports them
- Consistent interactions: Predictable behaviors across all modules

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- **Background**: 220 15% 12% (deep slate background)
- **Surface**: 220 15% 16% (elevated panels and cards)
- **Surface Elevated**: 220 15% 20% (modals, dropdowns, popovers)
- **Primary**: 217 91% 60% (vibrant blue for CTAs and active states)
- **Primary Hover**: 217 91% 65%
- **Success**: 142 71% 45% (green for successful operations)
- **Warning**: 38 92% 50% (amber for alerts)
- **Danger**: 0 72% 51% (red for destructive actions)
- **Text Primary**: 220 10% 95%
- **Text Secondary**: 220 10% 70%
- **Border**: 220 15% 25%

**Light Mode (Secondary)**
- **Background**: 0 0% 98%
- **Surface**: 0 0% 100%
- **Surface Elevated**: 0 0% 100%
- **Primary**: 217 91% 50%
- **Text Primary**: 220 15% 15%
- **Text Secondary**: 220 10% 45%
- **Border**: 220 15% 88%

**Semantic Colors**
- Oracle connection status: Use success/danger colors
- Role badges: Primary with opacity variations
- Export format indicators: Muted accent colors (PDF: red, Excel: green, CSV: blue)

### B. Typography

**Font Stack**
- **Primary**: 'Inter', system-ui, -apple-system, sans-serif
- **Monospace**: 'JetBrains Mono', 'Consolas', monospace (for SQL queries, procedure names)

**Type Scale**
- **Display (h1)**: 2.5rem, font-weight 700, line-height 1.2 (page titles)
- **Heading (h2)**: 1.875rem, font-weight 600, line-height 1.3 (section headers)
- **Subheading (h3)**: 1.5rem, font-weight 600, line-height 1.4 (card titles)
- **Body Large**: 1.125rem, font-weight 400, line-height 1.6 (emphasis text)
- **Body**: 1rem, font-weight 400, line-height 1.6 (default)
- **Body Small**: 0.875rem, font-weight 400, line-height 1.5 (table cells, labels)
- **Caption**: 0.75rem, font-weight 500, line-height 1.4, letter-spacing 0.02em (metadata, badges)

**Usage Guidelines**
- Module headings: Display or Heading size
- Data table headers: Body Small, font-weight 600, uppercase with letter-spacing
- Form labels: Body Small, font-weight 500
- Database objects (view names, procedures): Monospace font

### C. Layout System

**Spacing Primitives**
Use Tailwind units: **2, 4, 6, 8, 12, 16** for consistent rhythm
- **Component padding**: p-4 (cards), p-6 (modals), p-8 (page containers)
- **Element spacing**: gap-4 (form fields), gap-6 (card grids), space-y-6 (vertical sections)
- **Section margins**: mb-8 (between major sections), mb-12 (between modules)

**Grid System**
- **Sidebar Navigation**: Fixed 280px width (lg:w-280px)
- **Main Content Area**: Flexible, max-w-7xl with mx-auto
- **Dashboard Widgets**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-6
- **Form Layouts**: Single column, max-w-2xl for better readability
- **Data Tables**: Full width within container, horizontal scroll on mobile

**Container Behavior**
- Page wrapper: px-4 md:px-6 lg:px-8 with max-w-7xl
- Cards and panels: Consistent p-6 internal padding
- Modals: max-w-2xl (forms), max-w-4xl (data previews), max-w-6xl (wide tables)

### D. Component Library

**Navigation**
- **Sidebar**: Fixed left navigation (280px) with collapsible groups for modules (Reports, Procedures, Users, Settings)
- **Top Bar**: Breadcrumb navigation + user profile dropdown + theme toggle
- **Module Tabs**: Underlined tabs for switching between related views (e.g., Active Users / Inactive Users)

**Data Display**
- **Tables**: Striped rows (subtle alternate bg), sticky headers, sortable columns with caret indicators, row hover states, loading skeletons
- **Pagination**: Compact controls with page numbers, rows-per-page selector
- **Cards**: Elevated surface with rounded corners (rounded-lg), subtle shadow on hover
- **Badges**: Rounded-full pills for roles, statuses, tags with semantic colors
- **Empty States**: Centered icon + message + action button for no data scenarios

**Forms & Inputs**
- **Text Inputs**: Dark background (surface elevated), border on focus with primary color, floating labels
- **Selects**: Native-styled dropdowns with custom chevron icon
- **Dynamic Form Builder**: Procedure parameters auto-generate labeled inputs with type validation
- **Filter Builder**: Drag-and-drop zones for column selection, condition operators as button groups
- **File Upload**: Drag-and-drop zone for header/footer images with preview thumbnails

**Actions & Feedback**
- **Primary Button**: Solid primary color, medium weight, px-6 py-2.5 padding
- **Secondary Button**: Outline style with border, transparent bg
- **Danger Button**: Solid danger color for delete/destructive actions
- **Icon Buttons**: Square (w-10 h-10) with centered icon, subtle hover bg
- **Toast Notifications**: Slide in from top-right, auto-dismiss after 5s, semantic color coding
- **Loading States**: Skeleton screens for tables, spinner overlays for modals

**Data Visualization**
- **Connection Status Indicator**: Dot + label (Connected/Disconnected) in header
- **Permission Matrix**: Checkbox grid showing users/roles vs. views/procedures
- **Execution Logs**: Timeline view with expandable details per execution

**Dialogs & Modals**
- **Confirmation Dialogs**: Centered overlay with backdrop blur, clear action buttons
- **Settings Panels**: Tabbed interface (Connection, Branding, Export) within modal
- **Report Preview**: Full-screen modal with export options toolbar

### E. Animations

**Minimal, Purposeful Motion**
- **Page Transitions**: None (instant navigation for data app performance)
- **Hover States**: Static color/shadow changes only, no transforms
- **Loading Indicators**: Subtle pulse on skeleton screens, simple spinner rotation
- **Avoid**: Slide animations, fade-ins, parallax, decorative motion

---

## Module-Specific Guidelines

**Database Connection Setup (Admin)**
- Full-screen centered card (max-w-xl) on dedicated config page
- Form with connection fields + "Test Connection" button showing real-time status
- Success state displays schema info (view count, procedure count)

**Reports Module**
- Left panel: List of available views (virtualized for performance)
- Right panel: Data table with filter toolbar above (date range picker, column filters, search)
- Export button group (PDF/CSV/Excel) in top-right corner
- Preview modal shows print layout with custom header/footer

**Procedures Module**
- Two-column layout: Procedure list (left) + execution panel (right)
- Dynamic form renders based on detected parameters with appropriate input types
- Result display area shows output as formatted table or success message
- Execution history in collapsible panel below form

**User Management**
- Split view: User list table (left 60%) + user detail/edit form (right 40%)
- Permission matrix in dedicated tab using checkbox table layout
- Role badges color-coded consistently across interface

**Settings & Customization**
- Tabbed interface grouping related settings
- Image uploads show live preview of how header/footer appear on reports
- Connection settings in secure accordion (password fields masked)

---

## Images

This enterprise dashboard does NOT use a hero image. It's a utility-focused application where data and functionality are immediately accessible. The interface prioritizes:

**Where Images Appear**:
1. **Header/Footer Branding**: Admin-uploaded logos/images that appear on exported reports (preview shown in settings)
2. **Empty States**: Illustrative icons or simple graphics when no data exists (e.g., "No reports configured yet")
3. **User Avatars**: Small circular placeholders in profile dropdown (optional implementation)

**Visual Style for Graphics**:
- Use Material Design icon set via CDN for UI icons
- Empty state illustrations should be minimal, monochromatic line art
- Branding images uploaded by admin (JPEG/PNG support, max 500KB)