import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const postsPath = join(root, "POSTS.json");

type PostsFile = { posts: string[] };

function loadPosts(): string[] {
  const raw = readFileSync(postsPath, "utf8");
  const data = JSON.parse(raw) as PostsFile;
  if (!Array.isArray(data.posts)) {
    throw new Error("POSTS.json must contain a posts array");
  }
  const posts = data.posts.filter(
    (p): p is string => typeof p === "string" && /^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p),
  );
  if (posts.length === 0 || posts.length > 4) {
    throw new Error(`Expected 1-4 valid X post URLs, got ${posts.length}`);
  }
  if (new Set(posts).size !== posts.length) {
    throw new Error("POSTS.json contains duplicate post URLs");
  }
  return posts;
}

const posts = loadPosts();
const outDir = join(root, "output");
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "result.json"),
  JSON.stringify({ count: posts.length, posts }, null, 2) + "\n",
  "utf8",
);
console.log(`Validated ${posts.length} post(s) for the make.fun Boost X entry.`);
for (const post of posts) console.log(`- ${post}`);
