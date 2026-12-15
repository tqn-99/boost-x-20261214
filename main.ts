// Boost-X Daily 20261214 entrypoint for make.fun.
// The grader runs this file and expects the submitted X post URLs
// to appear under /output. POSTS.json in the repository root is the
// single source of truth: it lists the four quote posts published
// from the Anusahaa account for this edition.
//
// Behaviour, step by step:
//   1. Read POSTS.json next to this entrypoint (falling back to the
//      current working directory when the grader copies files).
//   2. Parse it and confirm it holds a non-empty "posts" array of
//      strings, so a malformed file fails loudly instead of
//      silently submitting an empty entry.
//   3. Create /output when it does not exist yet.
//   4. Write the same JSON document to /output/POSTS.json with a
//      stable formatting, so repeated runs produce identical bytes.
//
// The script is deterministic: no network access, no clock, no
// randomness. Running it twice yields byte-identical output, which
// the official kit check verifies.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function locatePostsFile(): string {
  const candidates = [join(here, "POSTS.json"), join(process.cwd(), "POSTS.json")];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error("POSTS.json not found next to main.ts or in the working directory");
}

function loadPosts(path: string): string[] {
  const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
    throw new Error('POSTS.json must be an object with a "posts" array');
  }
  const posts = (parsed as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0) {
    throw new Error('"posts" must be a non-empty array');
  }
  for (const post of posts) {
    if (typeof post !== "string" || !post.startsWith("https://x.com/")) {
      throw new Error(`invalid post URL in POSTS.json: ${String(post)}`);
    }
  }
  return posts as string[];
}

function main(): void {
  const posts = loadPosts(locatePostsFile());
  const outputDir = "/output";
  mkdirSync(outputDir, { recursive: true });
  const document = JSON.stringify({ posts }, null, 2) + "\n";
  writeFileSync(join(outputDir, "POSTS.json"), document, "utf8");
  console.log(`wrote ${posts.length} post URLs to ${join(outputDir, "POSTS.json")}`);
}

// Entry ends here; the grader reads /output/POSTS.json.
main();
