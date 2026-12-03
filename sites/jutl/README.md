# JUTL maintenance

The official JUTL v1.0 site uses JoeTrade's `doc/archive/JUTL.txt` from commit
`bd2178a`. The archived source has SHA-256
`656b50cee45edd56f00982a77251fbd2f8db210cf17e5bca2146ccf6e7d090f5`.
The published copy in `public/jutl-v1.txt` updates the opening and closing
edition labels and uses explicit Markdown line breaks in the preamble. The seven
chapters and their provisions are reproduced unchanged.

1. Follow the [JoeDocs pre-edit Git workflow](../../CONTRIBUTING.md#before-adding-or-editing-documentation).
2. Verify the edition and status in the designated JoeTrade source and update
   the provenance above. Preserve the text of the provisions and apply the
   edition labels approved for publication.
3. From `sites/jutl`, run `npm run docs:sync` and review all generated changes
   in `src/content/docs/`. The production build checks that these pages match
   this snapshot. Keep chapter routes and numbered article anchors such as
   `chapter-iii/#article-3.02` stable. If the structure or edition changes,
   review the generator, navigation, and landing metadata together.
4. From the repository root, run `npm ci`, `npm run build`, and
   `npm run preview`. Open `/jutl/` in the preview. Check the chapter sidebar,
   download link, and results for `3.02` and `auditable system`, a phrase from
   Article 7.11. Open the matches and confirm they lead to the relevant articles
   under `/jutl/`. Check the JoeDocs card and the All docs return link.
   Pagefind indexes the production output, so use the built preview for search.
