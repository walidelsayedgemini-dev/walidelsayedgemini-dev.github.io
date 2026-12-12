# Portfolio visitor experience

The Arabic and English routes present the same projects and evidence, with native RTL/LTR layout. Keep Full and reduced-motion preferences, keyboard access and usable static HTML. `TODO.md` records the prior iterations; `AGENTS.md` describes delivery to GitHub Pages.

- The gallery supports bilingual search (including project-name spacing and common Arabic technology spellings), filters and direct project links. A quick look shows one existing image and the verified role (or the recorded description for other projects). Show only actions that exist. Detailed decisions, screenshot controls and the optional video belong to the full study, not the overlay. Closing restores the opener; returning from a study preserves the specific card and its gallery context.
- The evidence section pairs each skill with a concrete implementation and a native link to the relevant section of a published study. It is not a second gallery.
- In Contact, visitors choose Front-end, Full-stack or Mobile and a PDF language, initially the language of the page. All CV entry points lead to this one picker; only the selected download opens a PDF. A single download link names the selection. All six original PDFs must remain accessible without JavaScript.
- Each full study includes a user-initiated silent preview with Arabic and English captions, followed by the existing editable enquiry and exact-card return links. Recording drafts are editorial source files only. Visiting a study or opening an enquiry must not send a message.

Switching the language of a study keeps the current reading section and gallery context. At phone widths, each stack group shows two representative tools, with accessible native disclosure of the rest. Desktop retains the full stack.

Personal/brand names and the native language picker must not be machine-translated into broken mixed-script text. Keep the hero name readable as two complete localized words, accessible to screen readers and copy, while preserving the original entrance animation and RTL/LTR. Protect only the identity and language controls, not the whole page. Choosing a native home language loads canonical localized HTML, preserving query and section hash rather than reconciling externally translated DOM.
