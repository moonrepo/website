Migrate all the old blog posts from `/Users/miles/Projects/moon/website/blog` to `web/content/blog`.

- Remove the existing blogs at `web/content/blog`​ since they were for testing.
- Rewrite to fumadocs blog format from docusaurus.
- Utilize our new components where applicable. Otherwise copy the old components over and make them compatible.
- All anchor links should point to their new locations.
  - For config settings (task options, etc), point to the relevant section in the documentation, instead of the API. If there are no docs, then link to the API as a fallback.
  - For links that no longer point to valid locations, either update them to the correct location or unlink them entirely.
- Any other blockers/risks/confusions, prompt me for guidance.
