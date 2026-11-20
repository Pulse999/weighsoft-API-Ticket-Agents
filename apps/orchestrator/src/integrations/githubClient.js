
import { Octokit } from "@octokit/rest";
import { config } from "../config/env.js";

export function createGitHubClient({
  token = config.github.token
} = {}) {
  if (
    typeof token !== "string" ||
    !token.trim()
  ) {
    throw new Error(
      "GitHub token is not configured. Set GITHUB_TOKEN in your environment."
    );
  }

  return new Octokit({
    auth: token,
    userAgent: "Weighsoft-Agentic-SDLC"
  });
}
