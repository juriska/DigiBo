# DigiBO - Bank Backoffice System

Modern enterprise-grade admin dashboard built with Angular 20 and Material Design. A comprehensive backoffice system for banking operations and business management.

![Angular](https://img.shields.io/badge/Angular-20.0.5-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)
![Material](https://img.shields.io/badge/Material-20.0.4-purple)
![License](https://img.shields.io/badge/license-Private-green)

## Overview

DigiBO is a feature-rich admin control panel designed for modern business operations, data management, and banking backoffice workflows. Built with cutting-edge Angular 20 standalone components and Material Design principles.

## Tech Stack

### Core Framework
- **Angular 20.0.5** - Latest Angular with standalone components
- **TypeScript 5.8** - Type-safe development
- **RxJS 7.8** - Reactive programming
- **Angular Material 20.0.4** - Material Design components
- **Angular CDK** - Component Development Kit

### UI & Visualization
- **AmCharts 5** - Advanced data visualization
- **ApexCharts** - Interactive chart library
- **Angular Tabler Icons** - 26,000+ icon set
- **ng-apexcharts** - Angular wrapper for ApexCharts

### Features & Utilities
- **ngx-translate** - Internationalization (i18n)
- **ngx-toastr** - Toast notifications
- **ngx-permissions** - Role-based access control (RBAC)
- **ngx-editor** - Rich text editor
- **ngx-dropzone** - File upload management
- **angular-calendar** - Calendar integration
- **ngx-scrollbar** - Custom scrollbars
- **ngx-pagination** - Data pagination
- **date-fns & moment.js** - Date manipulation

## Features

### Dashboards (3 Variants)
- Business metrics overview
- Analytics and statistics
- Advanced performance metrics
- Real-time data visualization
- Revenue charts and customer analytics

### Business Applications

#### E-commerce Module
- Product catalog management
- Product CRUD operations
- Shopping cart interface
- Product details pages

#### Communication & Collaboration
- **Chat** - Real-time messaging
- **Email** - Full email client (Inbox, Drafts, Sent)
- **Calendar** - Event scheduling
- **Notes** - Note-taking application
- **Todo** - Task management

#### Business Management
- **Invoice Management** - Create, view, edit invoices
- **Employee Management** - Employee database
- **Contact List** - CRM with contact management
- **Kanban Board** - Visual task management
- **Ticket System** - Support ticket tracking
- **Course Management** - Educational content
- **Blog/Posts** - Content management

#### User Management
- User profiles and details
- Followers and friends lists
- User gallery
- Permission and role management (RBAC)

### Forms
- **Form Elements**: Autocomplete, buttons, checkboxes, radio, datepicker
- **Form Layouts**: Vertical, horizontal, custom
- **Form Wizard**: Multi-step form flows
- **Advanced Forms**: Rich text editor, file uploads
- **Validation**: Reactive and template-driven forms

### Data Tables (14 Variations)
- Basic, dynamic, and expandable tables
- Sorting, filtering, and pagination
- Sticky headers and footers
- Row selection and context menus
- HTTP data integration
- Footer row calculations

### Charts & Visualization
- Line and area charts
- Column and bar charts
- Candlestick charts
- Pie and doughnut charts
- Radial and radar charts
- Gradient visualizations

### UI Components (Material Design)
Complete Material Design component showcase including:
- Badges, chips, and tabs
- Dialog and modal windows
- Lists, menus, and dividers
- Progress indicators
- Slide toggles and sliders
- Snackbars and tooltips
- Expansion panels
- Toolbars and paginators

### Theme Pages
- Pricing page
- FAQ section
- Account settings
- Tree view
- Landing page

### Front-Facing Pages
- Homepage
- About Us
- Blog (listing and details)
- Contact page
- Portfolio
- Pricing plans

### Authentication
- Login (side & boxed layouts)
- Register (side & boxed layouts)
- Forgot password
- Two-factor authentication
- Error and maintenance pages

## Architecture

### Project Structure

```
src/app/
├── components/          # Dashboard components
│   ├── dashboard1/
│   ├── dashboard2/
│   └── dashboard3/
├── layouts/            # Application layouts
│   ├── full/           # Full layout with sidebar
│   │   ├── vertical/   # Vertical navigation
│   │   ├── horizontal/ # Horizontal navigation
│   │   └── shared/     # Breadcrumb, customizer
│   └── blank/          # Minimal layout (auth pages)
├── pages/              # Feature modules
│   ├── dashboards/
│   ├── apps/
│   ├── forms/
│   ├── charts/
│   ├── tables/
│   ├── datatable/
│   ├── ui-components/
│   ├── widgets/
│   ├── theme-pages/
│   ├── authentication/
│   └── front-pages/
├── services/           # Business logic
│   └── apps/          # Feature services
│       ├── product/
│       ├── invoice/
│       ├── kanban/
│       └── ...
├── shared/            # Shared resources
│   ├── components/    # Reusable UI components
│   ├── models/        # TypeScript interfaces
│   ├── services/      # Shared services
│   └── pipes/         # Custom pipes
└── utils/             # Utility functions
```

### Design Patterns

- **Standalone Components** - Modern Angular architecture (no NgModule)
- **Lazy Loading** - Route-level code splitting for performance
- **Reactive Services** - RxJS BehaviorSubject for state management
- **Component Input Binding** - Direct route parameter binding
- **Singleton Services** - providedIn: 'root' pattern
- **Local Storage** - Client-side state persistence

### State Management
- RxJS Observables and Subjects
- BehaviorSubject for shared state
- localStorage for data persistence
- Service-based state management

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn
- Angular CLI 20

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Navigate to
http://localhost:4200
```

### Available Scripts

```bash
# Development server
npm start

# Production build
npm run build

# Watch mode (development)
npm run watch

# Run tests
npm test
```

## Development

### Build
```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

### Testing
```bash
npm test
```

Executes unit tests via Karma and Jasmine.

## Key Capabilities

1. **Multi-Dashboard Support** - 3 dashboard variations for different use cases
2. **Complete CRUD Operations** - Full create, read, update, delete across all modules
3. **Real-Time Features** - Chat, notifications, live updates
4. **Advanced Data Management** - 14 table variations with sorting, filtering, pagination
5. **Rich Forms** - Multiple layouts, validation, multi-step wizards
6. **Data Visualization** - 7+ chart types with interactive features
7. **File Management** - Upload and download capabilities
8. **Internationalization** - Multi-language support (i18n)
9. **Role-Based Access Control** - Permission management system
10. **Responsive Design** - Mobile-first Material Design

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Version

**Current Version:** 1.0.0

## License

Private - All rights reserved
