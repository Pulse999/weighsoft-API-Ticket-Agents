
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Octokit } from "@octokit/rest";

import { createGitHubClient } from "../src/integrations/githubClient.js";

describe("GitHub Client", () => {
  it("should create an authenticated Octokit client", () => {
    const client = createGitHubClient({
      token: "test-github-token"
    });

    assert.ok(client instanceof Octokit);
  });

  it("should expose the GitHub REST API request interface", () => {
    const client = createGitHubClient({
      token: "test-github-token"
    });

    assert.equal(typeof client.request, "function");
  });

  it("should reject a missing GitHub token", () => {
    assert.throws(
      () => createGitHubClient({ token: "" }),
      /GitHub token is not configured/
    );
  });

  it("should reject a whitespace-only GitHub token", () => {
    assert.throws(
      () => createGitHubClient({ token: "   " }),
      /GitHub token is not configured/
    );
  });

  it("should reject a non-string GitHub token", () => {
    assert.throws(
      () => createGitHubClient({ token: 12345 }),
      /GitHub token is not configured/
    );
  });
});
