import Home from "../components/landing/home";
import { toStaticHref } from "../shared/lib/static-export";
import { getLandingLanguageFromServer } from "../shared/lib/landing-language-server";

const storeUrl = toStaticHref("/themes");

export default async function HomePage() {
  const initialLanguage = await getLandingLanguageFromServer();

  return <Home storeHref={storeUrl} initialLanguage={initialLanguage} />;
}
