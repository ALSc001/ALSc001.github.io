"""Submit committed portfolio changes using the GitHub account already used by Git."""

import json
import subprocess
import sys
import time
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

REPOSITORY = "ALSc001/ALSc001.github.io"
API = "https://api.github.com"


def git(*args):
    return subprocess.check_output(["git", *args], text=True, encoding="utf-8").strip()


def github(method, endpoint, token, data=None):
    request = Request(
        API + endpoint,
        method=method,
        headers={"Authorization": "Bearer " + token, "Accept": "application/vnd.github+json",
                 "Content-Type": "application/json", "User-Agent": "portfolio-delivery"},
        data=json.dumps(data).encode() if data is not None else None,
    )
    try:
        with urlopen(request, timeout=30) as response:
            return json.load(response)
    except HTTPError as exc:
        raise SystemExit(f"GitHub {exc.code}: {exc.read().decode()}") from exc


def main():
    branch = git("branch", "--show-current")
    if branch not in {"claude/site", "codex/site"}:
        sys.exit("Use the Claude or Codex working branch to submit.")
    git("fetch", "origin", "main")
    if not git("diff", "--name-only", "origin/main...HEAD"):
        print("No new changes to publish.")
        return
    # A normal push rejects concurrent or unrelated changes to this working branch.
    git("push", "origin", "HEAD:refs/heads/" + branch)
    head = git("rev-parse", "HEAD")
    credentials = subprocess.run(
        ["git", "credential", "fill"], input="protocol=https\nhost=github.com\n\n",
        capture_output=True, text=True, check=True,
    )
    token = dict(line.split("=", 1) for line in credentials.stdout.splitlines() if "=" in line)["password"]
    base = "/repos/" + REPOSITORY
    query = urlencode({"base": "main", "head": "ALSc001:" + branch, "state": "open"})
    pulls = github("GET", base + "/pulls?" + query, token)
    if pulls:
        pull = pulls[0]
    else:
        pull = github("POST", base + "/pulls", token, {
            "base": "main", "head": branch, "title": git("log", "-1", "--format=%s"),
            "body": "Portfolio update from `" + branch + "`. Desktop and mobile checks run on GitHub.",
        })
    print(pull["html_url"], flush=True)
    pull_path = base + "/pulls/" + str(pull["number"])
    for _ in range(10):
        if pull["head"]["sha"] == head or pull["state"] != "open":
            break
        if git("ls-remote", "origin", "refs/heads/" + branch).split()[0] != head:
            break
        time.sleep(2)
        pull = github("GET", pull_path, token)
    if pull["head"]["sha"] != head:
        sys.exit("The remote branch moved. Review the newer commit and submit again.")
    if pull["draft"]:
        print("This pull request is marked as a draft.")
        return
    if pull.get("auto_merge"):
        return
    mutation = """
      mutation($pr:ID!, $head:GitObjectID!) {
        enablePullRequestAutoMerge(input:{pullRequestId:$pr,expectedHeadOid:$head,mergeMethod:MERGE}) {
          pullRequest { number }
        }
      }"""
    result = github("POST", "/graphql", token, {
        "query": mutation, "variables": {"pr": pull["node_id"], "head": head},
    })
    if result.get("errors"):
        # When checks already passed, GitHub can offer an immediate merge only.
        # The normal merge endpoint enforces the same branch rules and the exact head.
        state = github("GET", pull_path, token)
        if state["merged"]:
            return
        if state["mergeable_state"] != "clean" or state["head"]["sha"] != head:
            sys.exit(result["errors"][0]["message"])
        github("PUT", pull_path + "/merge", token, {"sha": head, "merge_method": "merge"})


if __name__ == "__main__":
    main()
