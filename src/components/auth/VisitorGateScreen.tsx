import React from 'react';
import { Briefcase, Compass } from 'lucide-react';
import { useUserStore, VisitorType } from '@/stores/userStore';
import { cn } from '@/utils/cn';

type PersonaCardProps = {
  type: VisitorType;
  title: string;
  description: string;
  icon: React.ElementType;
  onSelect: (type: VisitorType) => void;
};

const PersonaCard = ({ type, title, description, icon: Icon, onSelect }: PersonaCardProps) => (
  <button
    type="button"
    onClick={() => onSelect(type)}
    className={cn(
      'w-full text-left rounded-2xl border border-border bg-card p-6 shadow-sm',
      'hover:border-primary/50 hover:bg-primary/5 transition-all',
      'focus:outline-none focus:ring-2 focus:ring-primary/40'
    )}
  >
    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
      <Icon size={24} />
    </div>
    <div className="text-lg font-semibold">{title}</div>
    <div className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</div>
  </button>
);

export const VisitorGateScreen = () => {
  const { setVisitorType } = useUserStore();

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-background text-foreground p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="text-2xl font-bold">Welcome to dewaa97</div>
          <div className="text-sm text-muted-foreground mt-2">
            How are you visiting today? This helps tailor what you see first.
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <PersonaCard
            type="recruiter"
            title="I'm a Recruiter"
            description="Focused view with resume and professional background. Skip the experiments and research notes."
            icon={Briefcase}
            onSelect={setVisitorType}
          />
          <PersonaCard
            type="general"
            title="Just Exploring"
            description="Full access to research notes, stack comparisons, experiments, and everything else on this site."
            icon={Compass}
            onSelect={setVisitorType}
          />
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          You can switch your view anytime from the top menu.
        </p>
      </div>
    </div>
  );
};
