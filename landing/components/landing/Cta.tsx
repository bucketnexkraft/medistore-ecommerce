import Support from "./Support";
import type { LandingLanguage } from "../../shared/lib/landing-language";

type CtaProps = {
  initialLanguage?: LandingLanguage;
};

export default function Cta({ initialLanguage }: CtaProps) {
  return <Support initialLanguage={initialLanguage} />;
}
