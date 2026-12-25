import { getRepoLanguages } from "@/lib/github";

/**
 * Colors from github-linguist (lib/linguist/languages.yml) for the
 * languages of the embedded repos. Anything else falls back to a
 * neutral gray.
 */
const languageColors: Record<string, string> = {
  Assembly: "#6E4C13",
  C: "#555555",
  "C++": "#f34b7d",
  CSS: "#663399",
  Dockerfile: "#384d54",
  Go: "#00ADD8",
  HTML: "#e34c26",
  JavaScript: "#f1e05a",
  Kotlin: "#A97BFF",
  Makefile: "#427819",
  Meson: "#007800",
  Nix: "#7e7eff",
  "Objective-C": "#438eff",
  Perl: "#0298c3",
  Python: "#3572A5",
  Rust: "#dea584",
  SCSS: "#c6538c",
  Shell: "#89e051",
  Swift: "#F05138",
  TypeScript: "#3178c6",
  Vue: "#41b883",
};

const fallbackColor = "#a3a3a3"; // neutral-400

interface GithubLangBarProps {
  repo: string;
}

/**
 * Thin proportional language bar (like the one on GitHub's repo
 * page), rendered on the server from the languages API. Renders
 * nothing when the data is unavailable.
 */
const GithubLangBar = async ({ repo }: GithubLangBarProps) => {
  const languages = await getRepoLanguages(repo);
  const entries = Object.entries(languages ?? {}).filter(
    ([, bytes]) => bytes > 0,
  );
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) return null;

  const segments = entries
    .sort(([, a], [, b]) => b - a)
    .map(([name, bytes]) => ({
      name,
      percent: (bytes / total) * 100,
      color: languageColors[name] ?? fallbackColor,
    }));
  const label = segments
    .map(s => `${s.name} ${s.percent.toFixed(1)}%`)
    .join(", ");

  return (
    <div title={label}>
      <div className="flex h-1.5 w-full" aria-hidden="true">
        {segments.map(s => (
          <span
            key={s.name}
            className="h-full"
            style={{
              width: `${s.percent}%`,
              backgroundColor: s.color,
            }}
          />
        ))}
      </div>
      <ul className="sr-only">
        {segments.map(s => (
          <li key={s.name}>
            {s.name} {s.percent.toFixed(1)}%
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GithubLangBar;
