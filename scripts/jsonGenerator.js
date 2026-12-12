import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const CONTENT_DEPTH = 2;
const JSON_FOLDER = "./.json";
const BLOG_FOLDER = "src/content/blog";

// get data from markdown
const getData = (folder, groupDepth) => {
  const getPath = fs.readdirSync(folder);
  const removeIndex = getPath.filter((item) => !item.startsWith("-"));

  const getPaths = removeIndex.flatMap((filename) => {
    const filepath = path.join(folder, filename);
    const stats = fs.statSync(filepath);
    const isFolder = stats.isDirectory();

    if (isFolder) {
      return getData(filepath, groupDepth);
    } else if (filename.endsWith(".md") || filename.endsWith(".mdx")) {
      const file = fs.readFileSync(filepath, "utf-8");
      const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(file);
      if (!frontmatter) throw new Error("Missing frontmatter in " + filepath);
      const data = parse(frontmatter[1], { maxAliasCount: 0 });
      const content = file.slice(frontmatter[0].length);
      const pathParts = filepath.split(path.sep);
      const slug =
        data.slug ||
        pathParts
          .slice(CONTENT_DEPTH)
          .join("/")
          .replace(/\.[^/.]+$/, "");
      const group = pathParts[groupDepth];

      return {
        group: group,
        slug: slug,
        frontmatter: data,
        content: content,
      };
    } else {
      return [];
    }
  });

  return getPaths.filter((page) => !page.frontmatter?.draft && page);
};

fs.mkdirSync(JSON_FOLDER, { recursive: true });
const posts = JSON.stringify(getData(BLOG_FOLDER, 2));
fs.writeFileSync(path.join(JSON_FOLDER, "posts.json"), posts);
fs.writeFileSync(path.join(JSON_FOLDER, "search.json"), posts);
