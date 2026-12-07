'use client';

import TranslatedText from '@/app/components/translated-text';
import { SectionHeading } from '@/components/portfolio/section-heading';
import { SectionShell } from '@/components/portfolio/section-shell';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { professionalExperiences } from '@/data/portfolio';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

const INITIAL_COUNT = 5;

const EARLIER_ROLE_TITLES = new Set(['Customer Care Associate', 'Internet Cafe Operator']);

export function ExperienceSection() {
  const [showAll, setShowAll] = useState(false);

  const earlierRoles = professionalExperiences.filter((exp) =>
    EARLIER_ROLE_TITLES.has(exp.title)
  );
  const mainRoles = professionalExperiences.filter(
    (exp) => !EARLIER_ROLE_TITLES.has(exp.title)
  );

  const visibleMain = showAll ? mainRoles : mainRoles.slice(0, INITIAL_COUNT);

  return (
    <SectionShell id="experience">
      <SectionHeading
        title="Professional Experience"
        description="Recent roles and selected contributions, newest first."
      />

      <Accordion type="multiple" className="w-full space-y-3">
        {visibleMain.map((exp) => (
          <AccordionItem
            key={`${exp.title}-${exp.duration}`}
            value={`exp-${exp.title}-${exp.duration}`}
            className="motion-reveal rounded-lg border border-border/80 bg-card px-4 md:px-5 transition-colors hover:bg-muted/20"
          >
            <AccordionTrigger className="py-4 hover:no-underline">
              <div className="text-left">
                <h3 className="text-base font-semibold text-foreground md:text-lg">
                  <TranslatedText text={exp.title} />
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  <TranslatedText text={exp.company} />
                  <span className="mx-2">·</span>
                  <TranslatedText text={exp.duration} />
                </p>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              {exp.location && (
                <p className="mb-3 text-sm text-muted-foreground">{exp.location}</p>
              )}
              <ul className="space-y-2 border-l border-border pl-4">
                {exp.details.map((detail) => (
                  <li key={detail} className="text-sm leading-relaxed text-muted-foreground">
                    <TranslatedText text={detail} />
                  </li>
                ))}
              </ul>
              {exp.tags && exp.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {!showAll && mainRoles.length > INITIAL_COUNT && (
        <div className="mt-8">
          <Button variant="outline" onClick={() => setShowAll(true)}>
            <TranslatedText text="View Earlier Experience" />
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}

      {earlierRoles.length > 0 && (
        <div className="mt-12 border-t border-border/60 pt-8">
          <h3 className="motion-reveal mb-4 text-sm font-medium uppercase tracking-wide text-muted-foreground">
            <TranslatedText text="Earlier Roles" />
          </h3>

          <Accordion type="multiple" className="w-full space-y-3">
            {earlierRoles.map((exp) => (
              <AccordionItem
                key={`${exp.title}-${exp.duration}`}
                value={`earlier-${exp.title}-${exp.duration}`}
                className="motion-reveal rounded-xl border border-border/70 bg-muted/15 px-4 md:px-5 transition-colors hover:bg-muted/25"
              >
                <AccordionTrigger className="py-4 hover:no-underline">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-border/70 bg-background text-sm font-semibold text-foreground">
                      {getCompanyInitials(exp.company)}
                    </div>
                    <div className="text-left">
                      <h3 className="text-base font-semibold text-foreground md:text-lg">
                        <TranslatedText text={exp.title} />
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        <TranslatedText text={exp.company} />
                        <span className="mx-2">·</span>
                        <TranslatedText text={exp.duration} />
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  {exp.location && (
                    <p className="mb-3 text-sm text-muted-foreground">{exp.location}</p>
                  )}
                  <ul className="space-y-2 border-l border-border pl-4">
                    {exp.details.map((detail) => (
                      <li
                        key={detail}
                        className="text-sm leading-relaxed text-muted-foreground"
                      >
                        <TranslatedText text={detail} />
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </SectionShell>
  );
}

function getCompanyInitials(company: string) {
  const cleaned = company
    .replace(/\(.*?\)/g, ' ')
    .replace(/[·,–—-]/g, ' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();

  const parts = cleaned.split(/\s+/).filter(Boolean);
  const letters = parts
    .slice(0, 3)
    .map((p) => p[0]?.toUpperCase())
    .filter(Boolean);

  return letters.join('').slice(0, 3) || '•';
}
