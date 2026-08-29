import React from 'react';
import { cn } from '@/utils/cn';

type MarkdownContentProps = {
  content: string;
  className?: string;
};

export const MarkdownContent = ({ content, className }: MarkdownContentProps) => {
  const blocks = content.split('\n\n');

  return (
    <div className={cn('space-y-4 text-sm text-muted-foreground leading-relaxed', className)}>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={index} className="text-base font-semibold text-foreground mt-2">
              {trimmed.replace(/^##\s+/, '')}
            </h3>
          );
        }

        if (trimmed.startsWith('| ')) {
          const rows = trimmed.split('\n').filter((r) => r.trim() && !r.includes('---'));
          return (
            <div key={index} className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-xs">
                <tbody>
                  {rows.map((row, rowIndex) => {
                    const cells = row.split('|').filter(Boolean).map((c) => c.trim());
                    const isHeader = rowIndex === 0;
                    return (
                      <tr key={rowIndex} className={isHeader ? 'bg-muted/50 font-semibold' : 'border-t border-border'}>
                        {cells.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            {cell.replace(/\*\*/g, '')}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }

        if (trimmed.startsWith('- ')) {
          const items = trimmed.split('\n').filter((l) => l.startsWith('- '));
          return (
            <ul key={index} className="list-disc list-inside space-y-1">
              {items.map((item, itemIndex) => (
                <li key={itemIndex}>{item.replace(/^-\s+/, '').replace(/\*\*/g, '')}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="whitespace-pre-wrap">
            {trimmed.replace(/\*\*/g, '')}
          </p>
        );
      })}
    </div>
  );
};
