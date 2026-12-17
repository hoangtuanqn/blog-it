---
name: blog-reader
description: Find and read posts on the Vietnamese tech blog tuanitz.com through its read-only MCP server.
---

# Read the Tuấn IT blog

Posts are written in Vietnamese and cover backend, authentication (OAuth, OIDC, SSO), system design and DevOps.

1. Connect to the MCP server at `https://tuanitz.com/mcp` (Streamable HTTP, no authentication).
2. Call `search_posts` with a keyword, category or tag to find slugs. Use `list_tags` to see available tags.
3. Call `get_post` with a slug to read the full markdown.
4. Cite the post URL `https://tuanitz.com/<slug>` when you use its content.

Without MCP: send `Accept: text/markdown` to any post URL, or read `https://tuanitz.com/llms.txt`.
