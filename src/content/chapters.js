/**
 * Story content, following the storyboard ("Final storyboard") left to right.
 *
 * Chapter:  { id, title, transition?, transitionClass?, backdrop?, sections: Section[] }
 *   title       ==word== highlights a word as a sticker (like the hero's "circular")
 *   transition  lead-in line shown before the chapter ("but ...", "and so ...")
 *   transitionClass  extra class(es) on that line, e.g. "transition--big"
 *   backdrop    [{ src, width? }] framed images scattered faintly behind the chapter (src/graphics/backdrop.js)
 *
 * Section:  one of
 *   { type: "scrolly", id, graphic, visual?, steps: Step[], underTheHood? }
 *   { type: "text",    id, heading?, paragraphs: string[], underTheHood? }
 *   { type: "figure",  id, graphic, aspectRatio?, underTheHood?, ... }   full-width graphic, no steps
 *   { type: "cards",   id, steps: Step[], underTheHood? }   all step cards side by side, no graphic;
 *                      they slide in on arrival (step.enter: "left" | "right" | "bottom" to choose)
 *                      layout: "bubbles" shows them as full-width speech bubbles, alternating left/right
 *   graphic  key in src/graphics/index.js
 *   visual   what the visualisation should show (displayed by the placeholder)
 *
 * Step:     { text?, list?, ordered?, note?, visual?, image?, ...anything the graphic needs }
 *   image    picture shown for that step by the "image-steps" graphic (cross-fades between steps)
 *   list     bullet items; an array right after an item becomes its sub-list
 *   note     true = author's TODO note, styled differently
 *   visual   hint for what the visual shows at this step
 *
 * underTheHood: { blocks: [{ text } | { note } | { images: [..] } | { video }] }
 *   see src/hood.js. Image/video entries are captions now; add { src } later.
 *
 * Text supports **bold** and *italic*.
 */
import evaluativePrototype from "../assets/evaluative-prototype.mp4";
import italyMap from "../assets/illustrations/italy.svg";
import flock from "../assets/illustrations/flock.svg";
import kitchen from "../assets/illustrations/kitchen.svg";
import livingRoom from "../assets/illustrations/living-room.svg";
import children from "../assets/illustrations/children.svg";
import italyBins from "../assets/illustrations/italy-bins.svg";
import garbageTruck from "../assets/illustrations/garbage-truck.svg";
import carRide from "../assets/illustrations/car-ride.svg";
import sorting from "../assets/illustrations/sorting.svg";

export const chapters = [
  // 1 ────────────────────────────────────────────────────────────────────────
  {
    id: "diaper-benefits",
    title: "Disposable diapers are an amazing feat of engineering",
    sections: [
      {
        type: "scrolly",
        id: "diaper-benefits-scrolly",
        graphic: "diaper-benefits",
        visual:
          "Product photos (patterned diaper; baby standing by a diaper box) and a diaper illustration with an 'elasticity' callout.",
        steps: [
          { text: "Sets the rhythm in parent's lives", features: ["absorbent"] },
          {
            text: "Diaper changing is a moment to bond with my child and share responsbilities with my partner",
            features: ["stretchy", "soft", "comfortable", "convenient"],
          },
          { text: "Disposable diapers are suprior to all other alternatives", features: ["leakproof"] },
          // no `features`: every label is shown
          // { text: "babies are happy 😊 wearing them", visual: "baby photo" },
        ],
        underTheHood: {
          blocks: [
            { text: "show our desktop research about diapers and it's facts" },
            { images: ["Desktop research: diaper facts"] },
            { text: "+ some of the statements/quotes from our interviews" },
            { images: ["Interview quotes"] },
          ],
        },
      },
    ],
  },

  // 2 ────────────────────────────────────────────────────────────────────────
  // {
  //   id: "diaper-disadvantages",
  //   title: "Disposable diaper disadvantages",
  //   transition: "but ...",
  //   sections: [
  //     {
  //       type: "scrolly",
  //       id: "diaper-disadvantages-scrolly",
  //       graphic: "diaper-disadvantages",
  //       visual: "The environmental cost of disposable diapers: biodegradation time, waste share, diapers per child, AHP tonnage.",
  //       steps: [
  //         { text: "disposable diapers take 500 years to biodegrade" },
  //         { text: "they are very harmful for the environment" },
  //         { text: "they end up in landfills or being burned to generate energy" },
  //         { text: "**Used diapers, diapers and sanitary napkins make up about 4% of municipal solid waste**" },
  //         { text: "**An average child wearing diapers for the first 2.5 years will use between 6000 and 7000 disposable diapers**" },
  //         { text: "**absorbent hygiene products (AHP) industry, which currently contributes about 900,000 tons**" },
  //       ],
  //       underTheHood: {
  //         blocks: [{ note: "probably nothing particular to show about under the hood" }],
  //       },
  //     },
  //   ],
  // },

  // 3 ────────────────────────────────────────────────────────────────────────
  // {
  //   id: "bergamo-circular-economy",
  //   title: "Bergamo has circular economy",
  //   transition: "and that is why...",
  //   sections: [
  //     {
  //       type: "scrolly",
  //       id: "bergamo-circular-economy-scrolly",
  //       graphic: "bergamo-circular-economy",
  //       visual: "Bergamo circular economy stats.",
  //       steps: [
  //         { text: "TODO: put bergamo circular eco stats...", note: true },
  //         {
  //           text: "TODO: what is the goal of the circular economy & what our desktop research found...",
  //           note: true,
  //         },
  //         { text: "this is what we did" },
  //       ],
  //       underTheHood: {
  //         blocks: [
  //           {
  //             note: "TODO: talk about desktop research and all the info we gathered in week 1 in michael's class about the circular economy and initiatives",
  //           },
  //           { images: ["Sustainable textile fair & swap party (Riciclo, Riuso, Ricamo, Ricucio), 22 November"] },
  //           {
  //             text: "we attended the event on Sunday and tried to understand diaper usage and why people use diapers and how many - what's the impact of disposable diapers on the envn",
  //           },
  //         ],
  //       },
  //     },
  //   ],
  // },

  // 4 ────────────────────────────────────────────────────────────────────────
  {
    id: "recycling-programme",
    transition: "...because of this, diapers are ubiquitous",
    title: "and diapers are really hard to recycle",
    backdrop: [
      { src: italyMap, width: 0.26 },
      { src: flock, width: 0.32 },
    ],
    sections: [
      {
        // System network graph (src/graphics/network.js) pinned beside the cards
        type: "scrolly",
        id: "recycling-programme-scrolly",
        graphic: "recycling-programme",
        // One card per sub-section. `highlight` lists the nodes the graph emphasises for that card
        // (links between highlighted nodes are emphasised too); omit it to show the whole system.
        steps: [
          {
            text: "The current diaper system is linear and not circular. All diapers end up in landfills or being burned to generate energy.",
            highlight: [],
          },
          {
            text: "In order to make the diaper system circular, Bergamo's recycling programme aims to collect used diapers and recycles them into new diapers.",
            // New on this card: closes the loop back into manufacturing
            addChains: [["waste collectors", "diaper recycling facility", "diaper manufacturers"]],
            highlight: ["waste collectors", "diaper recycling facility", "diaper manufacturers"],
          },
        ],
        center: "diapers", // laid out around diapers: what leads to it on the left, what follows on the right
        // Each chain is a path through the system; consecutive names are linked.
        chains: [
          ["raw materials", "diaper manufacturers", "retail stores", "parents"],
          ["parents", "babies", "diapers", "bins", "waste collectors", "landfills"],
          ["older adults", "diapers"],
          ["retail stores", "hospitals", "babies"],
          ["retail stores", "hospitals", "older adults"],
          ["child care facilities", "babies"],
          ["parents", "cloth diapers", "babies"],
        ],
        // Optional: which row each node sits in (top → bottom). Unlisted nodes fall back to
        // the row of the first chain they appear in, below these rows.
        rows: [
          ["raw materials", "diaper manufacturers", "retail stores", "hospitals", "older adults", "diaper recycling facility"],
          ["parents", "babies", "diapers", "bins", "waste collectors", "landfills"],
          ["cloth diapers"],
          ["child care facilities"],
        ],
        underTheHood: {
          blocks: [
            { text: "we did so by understanding the system" },
            { images: ["Systems map (sticky notes)"] },
            {
              text: "we identified the gap in the system and what would be the most effective way to make a linear economy into a circular economy",
            },
            { images: ["Sketch: starlings' co-ordinated movements"] },
            {
              text: "we got inspired by nature and then took inspiration from birds & ants and using those metaphors",
            },
          ],
        },
      },
    ],
  },

  // 5 ────────────────────────────────────────────────────────────────────────
  {
    id: "evaluating-recycling",
    title: "An investigation into diaper usage and recycling behaviours and alternatives",
    transition: "but how would such a programme work for people...?",
    sections: [
      {
        type: "scrolly",
        id: "evaluating-recycling-scrolly",
        graphic: "evaluating-recycling",
        visual: "What participation in a recycling programme would need, and what mothers told us.",
        steps: [
          {
            text: "Parents expressed interest in the recycling but were too busy to even consider it",
            image: kitchen,
            ordered: true,
            // list: [
            //   "the diaper recycling programme is “convenient” and easy for people to participate in -",
            //   ["what would they need in order to participate?", "what are the challenges in participating in such a programme?"],
            // ],
          },
          {
            text: "If there were a recycling programme, it should fit into their busy schedule and be made accessible by provding the tools for them to recycle at home as well as on the move",
            image: carRide,
          },
          {
            text: "Diapers are relevant topic in our family. It divides our roles as parents - dad manages poop/diapers and I manage other things",
            image: livingRoom,
          },
          {
            text: "I know they are good for the environment but for me it’s not very comfortable, I’m always in a rush. If I have to wash all the diapers and everything, I don’t know. I have a big home and I have to take care. So it’s not very easy",
            image: children,
          },
          // {
          //   text: "Municipality provides bins - but not enough to dispose all diapers",
          //   image: italyBins,
          // },
          {
            text: "Municipality provides bin bags - but not enough to dispose all diapers",
            image: italyBins,
          },
          {
            text: "Separating out diapers and wet-wipes is a challenging because the needs of the recycling are specific",
            image: sorting,
          },
        ],
        underTheHood: {
          blocks: [
            { text: "we did generative research & interviewed mothers" },
            { images: ["Interview session"] },
            {
              text: "we wanted to learn challenges in recycling programme - we used a magic-wand method to paint a future and ask them questions about challenges they foresee",
            },
            { text: "we asked them about experience and using disposable diapers and how their experience with it" },
            { images: ["A mother showing a used diaper", "Diaper disposal bin"] },
            { text: "we asked them about their routines, motherhood and their schedules" },
          ],
        },
      },
    ],
  },

  // 6 ────────────────────────────────────────────────────────────────────────
  {
    id: "convenience-priority",
    title: "==CONVENICNE== is top priority, even for environmentally conscious parents",
    transition: "in summary...",
    sections: [
      {
        // Full-width figure, no step cards. Each entry in `windows` is one glowing window
        // in the townscape; clicking it opens a dialog with that entry's own content.
        type: "figure",
        id: "convenience-priority-figure",
        graphic: "convenience-priority",
        aspectRatio: "1600 / 1300", // townscape.svg viewBox
        visual: "Mothers' priorities, leading to a cloth diaper subscription service.",
        // Window: { window?, title?, blocks }  (blocks as in underTheHood)
        //   window  fixed window id from townscape-windows.csv (e.g. "R07-F2-W1"); omit for a random one
        windows: [
          {
            title: "Motherhood is time consuming",
            blocks: [
              {
                list: [
                  "mother hood is time consuming",
                  "if there were a recycling programme, it should fit into their busy schedule",
                  "**parents make decisions based on child's comfort & an ability to familiarise them to alternatives like cloth diapers**",
                ],
              },
            ],
          },
          {
            title: "An additional responsibility",
            blocks: [{ text: "...a recycling programme is something I would be like, but it is also additional responsbility to gather bins and hand it over to a recycler. Maybe if they buy me the bin & pick them up, it could be nice" }],
          },
          {
            title: "We interviewed mothers",
            blocks: [
              { text: "we did generative research & interviewed mothers" },
              {
                images: [
                  "Interview synthesis: feeling of joyfulness but exhaustion · visibility & operating in short term plans/goals · convenience is TOP PRIORITY · needs rest & sleep · multi-tasker to finish chores · making decisions based off of their child's needs",
                ],
              },
            ],
          },
          {
            title: "Finding the gap",
            blocks: [
              {
                text: "we identified the gap in the system and what would be the most effective way to make a linear economy into a circular economy",
              },
            ],
          },
          {
            title: "A cloth diaper service",
            blocks: [
              {
                text: "So here's a service that provides access to try cloth diapers and move towards an env conscious choice",
              },
            ],
          },
          {
            title: "A subscription model",
            blocks: [
              {
                text: "A subscription based model where we evaluated that making cloth diapers more accessible and convenient + cheaper for people to use",
              },
            ],
          },
        ],
      },
    ],
  },

  // 7 ────────────────────────────────────────────────────────────────────────
  {
    id: "convenience-vs-env",
    title: "Evaluating convenience with env consciousness",
    transition: "What if we can create an opportunity for parents to test, experiment and familiase themselves with environmentally conscious options?",
    sections: [
      {
        type: "scrolly",
        id: "convenience-vs-env-scrolly",
        graphic: "convenience-vs-env",
        // Video visual (src/graphics/video.js): plays muted while on screen, pauses when scrolled away
        video: { src: evaluativePrototype, caption: "Evaluative prototype: cloth diaper delivery service" },
        steps: [
          { list: ["combined the fact that convenience with env conscious decision is a way to go..."] },
          {
            text: "so we provided a delivery service designed for convenience and use alternative diaper usage i.e. cloth diapers",
          },
          {
            text: "what we learnt from our prototype evaluation showed us that",
            ordered: true,
            list: ["providing a service with re-used diapers is the least of the concerns for parents", "..."],
          },
        ],
        underTheHood: {
          blocks: [{ text: "our prototype video..." }, { video: "Prototype video" }],
        },
      },
    ],
  },

  // 8 ────────────────────────────────────────────────────────────────────────
  {
    id: "reasons-for-rejection",
    title: "Because...",
    transition: "and parents rejected it...",
    transitionClass: "transition--big",
    sections: [
      {
        type: "cards",
        id: "reasons-for-rejection-cards",
        layout: "bubbles",
        steps: [
          {
            text: "we can look into evaluating a diaper recycling programme that focuses on an effective collection strategy",
            ordered: true
          },
          {
            text: "innovation in the diaper design itself to make it more sustainable and environmentally friendly",
          },
          {
            text: "cater the cloth diapers to a very niche demographic (age group + geography + income class)"
          }
        ],
        underTheHood: {
          blocks: [{ text: "..." }],
        },
      },
    ],
  },

  // 9 ────────────────────────────────────────────────────────────────────────
  {
    id: "future-direction",
    title: "Future direction",
    transition: "...",
    transitionClass: "transition--big",
    sections: [
      {
        type: "cards",
        id: "future-direction-cards",
        steps: [
          {
            text: "we can look into evaluating a diaper recycling programme that focuses on an effective collection strategy",
            ordered: true
          },
          {
            text: "innovation in the diaper design itself to make it more sustainable and environmentally friendly",
          },
          {
            text: "cater the cloth diapers to a very niche demographic (age group + geography + income class)"
          }
        ],
        underTheHood: {
          blocks: [{ text: "..." }],
        },
      },
    ],
  },
];
