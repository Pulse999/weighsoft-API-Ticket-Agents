import { config } from "../config/env.js";

export class IssueHandler {
  constructor({ repositoryService }) {
    if (
      !repositoryService ||
      typeof repositoryService.listAgentIssues !== "function" ||
      typeof repositoryService.getIssue !== "function"
    ) {
      throw new TypeError("A valid GitHub repository service is required.");
    }

    this.repositoryService = repositoryService;
  }

  async getAgentIssues() {
    return this.repositoryService.listAgentIssues({
      owner: config.github.owner,
      repo: config.github.repo,
    });
  }

  async prepareIssue(issueNumber) {
    if (!Number.isInteger(issueNumber) || issueNumber < 1) {
      throw new TypeError("Issue number must be a positive integer.");
    }

    const issue = await this.repositoryService.getIssue({
      owner: config.github.owner,
      repo: config.github.repo,
      issueNumber,
    });

    if (issue.state !== "open") {
      throw new Error("Only open Issues can be processed.");
    }

    const labels = Array.isArray(issue.labels)
      ? issue.labels
          .map((label) => (typeof label === "string" ? label : label?.name))
          .filter(Boolean)
      : [];

    if (!labels.includes("agent")) {
      throw new Error('Issue must have the "agent" label.');
    }

    return {
      number: issue.number,
      title: issue.title,
      description: issue.body ?? "",
      labels,
      url: issue.html_url,
      state: issue.state,
    };
  }
}
