import { PROJECTS } from "../../components/data";
import { getAllPosts } from "../../lib/posts";

export const dynamic = "force-static";

const SITE_URL = "https://var-raphael.vercel.app";

function firstSentence(text: string) {
  const i = text.indexOf(". ");
  return i === -1 ? text : text.slice(0, i + 1);
}

export function GET() {
  const projects = PROJECTS.map((p) => {
    const item = p as any;
    const link = item.live || item.github;
    return `- [${item.title}](${link}): ${firstSentence(item.desc)}`;
  });
  const posts = getAllPosts().map(
    (p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`
  );

  const body = `# Raphael Samuel

> Self-taught software engineer in Nigeria building AI agent tooling and data infrastructure end to end, mostly in Go, Python, TypeScript and Next.js. Two of his own startups plus client work.

## Projects

${projects.join("\n")}

## Blog

${posts.join("\n")}

## Links

- [Portfolio](${SITE_URL}): projects, stack and contact
- [Blog](${SITE_URL}/blog): all posts
- [CV](${SITE_URL}/cv.pdf): curriculum vitae
- [GitHub](https://github.com/var-raphael): source code
- [LinkedIn](https://www.linkedin.com/in/samuel-raphael-7679313a2)
- [X](https://x.com/PhantomDev001)

## Contact

samuelraphael925@gmail.com
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
