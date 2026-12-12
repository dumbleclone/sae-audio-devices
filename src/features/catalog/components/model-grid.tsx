import { modelsInSection, type Section } from "../utils/models";
import { ModelCard } from "./model-card";

/** A section's Models as cards, each arriving as it scrolls into view. */
export const ModelGrid = ({ section }: { section: Section }) => (
  <ul className="stagger mt-8 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
    {modelsInSection(section).map(({ slug }) => (
      <li className="reveal" key={slug}>
        <ModelCard slug={slug} />
      </li>
    ))}
  </ul>
);
