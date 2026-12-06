import type { Locale } from "./locale";
import { PUBLIC_PROJECTS, type PortfolioProject } from "./projects";
import { availabilityOf, type Availability } from "./availability";

// Keep the full multilingual catalog on the server/build side.
// Client filters receive only the current locale and the existing evidence fields.
export type LocalizedProject = Omit<PortfolioProject, "text" | "demoNotice"> & {
  headline: string;
  description: string;
  demoNotice?: string;
  order: number;
  availability: Availability;
};

export function localizedProjects(locale: Locale): readonly LocalizedProject[] {
  return PUBLIC_PROJECTS.map(({ text, demoNotice, ...project }, index) => ({
    ...project,
    headline: text[locale].headline,
    description: text[locale].description,
    ...(demoNotice ? { demoNotice: demoNotice[locale] } : {}),
    order: index + 1,
    availability: availabilityOf({ ...project, text, demoNotice }),
  }));
}
