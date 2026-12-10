/**
 * Story content. Edit this file to define chapters, sections and steps.
 *
 * Chapter:  { id, title, sections: Section[] }
 * Section:  one of
 *   { type: "text",    id, heading?, paragraphs: string[] }
 *   { type: "scrolly", id, graphic: <key in src/graphics/index.js>, steps: Step[] }
 * Step:     { text: string, ...anything the graphic needs (e.g. state) }
 *
 * In a scrolly section the graphic stays pinned while the steps scroll past.
 * Each time a step becomes active, the graphic's update(step, index) is called.
 */
export const chapters = [
  {
    id: "chapter-1",
    title: "Chapter 1: Placeholder",
    sections: [
      {
        type: "text",
        id: "c1-intro",
        heading: "Introduction",
        paragraphs: [
          "Placeholder intro paragraph for chapter 1.",
          "A second paragraph to set up the first graphic.",
        ],
      },
      {
        type: "scrolly",
        id: "c1-scrolly",
        graphic: "placeholder",
        steps: [
          { text: "Step 1: placeholder.", state: "a" },
          { text: "Step 2: placeholder.", state: "b" },
          { text: "Step 3: placeholder.", state: "c" },
        ],
      },
    ],
  },
  {
    id: "chapter-2",
    title: "Chapter 2: Placeholder",
    sections: [
      {
        type: "text",
        id: "c2-intro",
        heading: "Section heading",
        paragraphs: ["Placeholder paragraph for chapter 2."],
      },
      {
        type: "scrolly",
        id: "c2-scrolly",
        graphic: "placeholder",
        steps: [
          { text: "Step 1: placeholder.", state: "a" },
          { text: "Step 2: placeholder.", state: "c" },
        ],
      },
    ],
  },
  {
    id: "chapter-3",
    title: "Chapter 3: Placeholder",
    sections: [
      {
        type: "text",
        id: "c3-conclusion",
        heading: "Conclusion",
        paragraphs: ["Placeholder concluding paragraph."],
      },
    ],
  },
];
