import React from 'react';
import { Wrench } from 'lucide-react';
import { ToolboxLinksSection } from '@/components/apps/ToolboxLinksSection';
import toolboxData from '@/data/toolbox-links.json';

export const ToolboxApp = () => {
  return (
    <div className="h-full w-full bg-background text-foreground overflow-y-auto">
      <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-10">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Wrench size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Toolbox</h1>
            <p className="text-sm text-muted-foreground">
              {toolboxData.meta.description}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <ToolboxLinksSection />
        </div>
      </div>
    </div>
  );
};
