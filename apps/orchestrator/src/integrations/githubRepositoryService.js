
export class GitHubRepositoryService {
  constructor({ client }) {
    if (!client || !client.rest) {
      throw new TypeError(
        "A valid GitHub client is required."
      );
    }

    this.client = client;
  }

  validateRepository(owner, repo) {
    if (
      typeof owner !== "string" ||
      !owner.trim() ||
      typeof repo !== "string" ||
      !repo.trim()
    ) {
      throw new TypeError(
        "Valid GitHub repository owner and name are required."
      );
    }
  }

  async getRepository({ owner, repo }) {
    this.validateRepository(owner, repo);

    const response = await this.client.rest.repos.get({
      owner,
      repo
    });

    return response.data;
  }

  async listOpenIssues({
    owner,
    repo,
    labels,
    perPage = 100
  }) {
    this.validateRepository(owner, repo);

    if (
      !Number.isInteger(perPage) ||
      perPage < 1 ||
      perPage > 100
    ) {
      throw new TypeError(
        "perPage must be an integer between 1 and 100."
      );
    }

    if (
      labels !== undefined &&
      (!Array.isArray(labels) ||
        labels.some(
          (label) =>
            typeof label !== "string" || !label.trim()
        ))
    ) {
      throw new TypeError(
        "Labels must be an array of non-empty strings."
      );
    }

    const response = await this.client.rest.issues.listForRepo({
      owner,
      repo,
      state: "open",
      labels: labels?.join(","),
      per_page: perPage,
      sort: "created",
      direction: "asc"
    });

    // GitHub's Issues endpoint also returns pull requests.
    // Exclude them because this service handles Issues only.
    return response.data.filter(
      (issue) => !issue.pull_request
    );
  }

  async getIssue({
    owner,
    repo,
    issueNumber
  }) {
    this.validateRepository(owner, repo);

    if (
      !Number.isInteger(issueNumber) ||
      issueNumber < 1
    ) {
      throw new TypeError(
        "Issue number must be a positive integer."
      );
    }

    const response = await this.client.rest.issues.get({
      owner,
      repo,
      issue_number: issueNumber
    });

    if (response.data.pull_request) {
      throw new Error(
        "The requested item is a pull request, not an Issue."
      );
    }

    return response.data;
  }

  async listAgentIssues({
    owner,
    repo,
    agentLabel = "agent",
    perPage = 100
  }) {
    if (
      typeof agentLabel !== "string" ||
      !agentLabel.trim()
    ) {
      throw new TypeError(
        "Agent label must be a non-empty string."
      );
    }

    return this.listOpenIssues({
      owner,
      repo,
      labels: [agentLabel],
      perPage
    });
  }
}
