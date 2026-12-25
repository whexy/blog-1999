import NextImage from "next/image";
import { StarIcon } from "@heroicons/react/24/outline";
import {
  CodiconIssues,
  GithubMark,
  IconoirGitFork,
} from "@/components/UI/Graphic/icons/Github";
import GithubLangBar from "@/components/MDX/Extern/GithubLangBar";
import { getRepoData } from "@/lib/github";

interface GithubRepoProps {
  repo: string;
}

const GithubRepo = async ({ repo }: GithubRepoProps) => {
  const [username, repoName] = repo.split("/");
  const info = await getRepoData(repo);
  const available = Boolean(info?.owner);

  const stats = [
    { Icon: StarIcon, label: "Stars", value: info?.stargazers_count },
    {
      Icon: IconoirGitFork,
      label: "Forks",
      value: info?.forks_count,
    },
    {
      Icon: CodiconIssues,
      // GitHub counts pull requests as issues in this field.
      label: "Open issues and pull requests",
      value: info?.open_issues_count,
    },
  ];

  return (
    <div
      className={`not-prose mx-auto max-w-xl font-sans transition-all duration-200 ${
        available ? "sm:hover:scale-[1.02]" : ""
      }`}>
      <a
        href={`https://github.com/${repo}`}
        target="_blank"
        rel="noopener noreferrer"
        className="secondbg block overflow-hidden rounded-xl">
        <div className="flex space-x-4 p-4">
          <div className="grid flex-none place-items-center">
            {available ? (
              <NextImage
                src={info.owner.avatar_url}
                className="overflow-hidden rounded-full"
                alt={username}
                height={60}
                width={60}
              />
            ) : (
              <div className="bg-placeholder flex h-15 w-15 items-center justify-center overflow-hidden rounded-full">
                <GithubMark className="text-ink-faint h-8 w-8" />
              </div>
            )}
          </div>
          <div className="flex flex-col justify-between space-y-1">
            <div>
              <p className="text-lg">
                {username}/
                <span className="font-semibold">{repoName}</span>
              </p>
              {available ? (
                info.description && (
                  <p className="text-sm">{info.description}</p>
                )
              ) : (
                <p className="text-ink-muted text-sm">
                  Repository information unavailable
                </p>
              )}
            </div>
            <div
              className={`flex space-x-4 text-sm ${
                available ? "" : "text-ink-faint"
              }`}>
              {stats.map(({ Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center space-x-1"
                  title={label}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <p>
                    <span className="sr-only">{label}: </span>
                    {available ? value : "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {available && <GithubLangBar repo={repo} />}
      </a>
    </div>
  );
};

export default GithubRepo;
