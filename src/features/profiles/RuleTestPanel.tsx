import type { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';

import type { RuleExampleResult } from '@/api/validationProfiles';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

const outcomeLabels: Record<string, string> = {
  pass: 'Passed',
  fail: 'Failed',
  not_applicable: 'Not applicable',
  unknown: 'Needs review',
  error: 'Could not check',
};

const expectedLabels = {
  pass: 'Should pass',
  fail: 'Should fail',
  not_applicable: 'Should not apply',
};

export default function RuleTestPanel({
  children,
  results,
  className,
}: {
  children: ReactNode;
  results: RuleExampleResult[];
  className?: string;
}) {
  return (
    <Accordion
      type="single"
      collapsible
      className={cn('min-w-0 border-t border-gray-200', className)}
    >
      <AccordionItem value="test-rule">
        <AccordionTrigger className="cursor-pointer items-center text-gray-700 hover:bg-gray-100 hover:no-underline focus-visible:ring-gray-300">
          <span className="flex items-center gap-2">
            <FlaskConical className="size-4" aria-hidden />
            Test rule
          </span>
        </AccordionTrigger>
        <AccordionContent className="h-auto space-y-3 pt-2">
          {children}
          {results.length > 0 && (
            <div aria-live="polite" className="grid gap-2 sm:grid-cols-2">
              {results.map((result, index) => (
                <p
                  key={index}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm',
                    result.outcome === result.expected
                      ? 'bg-green-50 text-green-800'
                      : 'bg-red-50 text-red-700',
                  )}
                >
                  {result.expected && `${expectedLabels[result.expected]} · `}
                  {outcomeLabels[result.outcome] ?? result.outcome}
                </p>
              ))}
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
