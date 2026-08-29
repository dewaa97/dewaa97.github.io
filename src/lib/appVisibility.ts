import { App } from '@/stores/appStore';
import { VisitorType } from '@/stores/userStore';

export function filterAppsForVisitor(
  apps: App[],
  visitorType: VisitorType | null,
  isAdmin = false
): App[] {
  if (!visitorType) return [];

  return apps.filter((app) => {
    const audience = app.audience ?? 'all';
    if (audience === 'admin') return isAdmin;
    if (audience === 'general') return visitorType === 'general' || isAdmin;
    return true;
  });
}

export function getVisitorTypeLabel(type: VisitorType): string {
  return type === 'recruiter' ? 'Recruiter' : 'General Visitor';
}
