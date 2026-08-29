import { lazy, type ComponentType } from 'react';
import { FileText, Settings, BookOpen, PenLine, Briefcase, Wrench, Layers } from 'lucide-react';
import { App } from '@/stores/appStore';
import { PortfolioApp } from '@/components/apps/PortfolioApp';
import { ProjectPortfolioApp } from '@/components/apps/ProjectPortfolioApp';
import { SettingsApp } from '@/components/apps/SettingsApp';
import { ReadmeApp } from '@/components/apps/ReadmeApp';
import { ToolboxApp } from '@/components/apps/ToolboxApp';
import { AdminEditorApp } from '@/components/apps/AdminEditorApp';

const LandingPageCollectionApp = lazy(() =>
  import('@/components/apps/LandingPageCollectionApp').then((module) => ({
    default: module.LandingPageCollectionApp,
  }))
);

export const initialApps: App[] = [
  {
    id: 'readme',
    title: 'Read Me',
    icon: BookOpen,
    component: ReadmeApp,
    defaultSize: { width: 760, height: 560 },
    isResizable: true,
    audience: 'general',
  },
  {
    id: 'portfolio',
    title: 'Resume',
    icon: FileText,
    component: PortfolioApp,
    defaultSize: { width: 900, height: 600 },
    isResizable: true,
    audience: 'all',
  },
  {
    id: 'project-portfolio',
    title: 'Portfolio',
    icon: Briefcase,
    component: ProjectPortfolioApp,
    defaultSize: { width: 920, height: 680 },
    isResizable: true,
    audience: 'all',
  },
  {
    id: 'toolbox',
    title: 'Toolbox',
    icon: Wrench,
    component: ToolboxApp,
    defaultSize: { width: 860, height: 600 },
    isResizable: true,
    audience: 'general',
  },
  {
    id: 'landing-page-collection',
    title: 'Landing Page',
    icon: Layers,
    component: LandingPageCollectionApp,
    defaultSize: { width: 1100, height: 720 },
    isResizable: true,
    audience: 'all',
  },
  {
    id: 'admin-editor',
    title: 'Article Editor',
    icon: PenLine,
    component: AdminEditorApp,
    defaultSize: { width: 900, height: 640 },
    isResizable: true,
    audience: 'admin',
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: Settings,
    component: SettingsApp,
    defaultSize: { width: 600, height: 400 },
    isResizable: false,
    audience: 'general',
  },
];
