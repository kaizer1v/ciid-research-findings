/**
 * Story content, following the storyboard ("Final storyboard") left to right.
 *
 * Chapter:  { id, title, transition?, transitionClass?, backdrop?, sections: Section[] }
 *   title       ==word== highlights a word as a sticker (like the hero's "circular")
 *   transition  lead-in line shown before the chapter ("but ...", "and so ...")
 *   transitionClass  extra class(es) on that line, e.g. for a one-off variant
 *   backdrop    [{ src, width? }] framed images scattered faintly behind the chapter (src/graphics/backdrop.js)
 *   transitionArt  { src, side?: "left" | "right" } illustration beside the transition line, in the gap
 *                  before the chapter (outside its panel)
 *
 * Section:  one of
 *   { type: "scrolly", id, graphic, visual?, steps: Step[], underTheHood? }
 *   { type: "text",    id, heading?, paragraphs: string[], underTheHood? }
 *   { type: "figure",  id, graphic, aspectRatio?, underTheHood?, ... }   full-width graphic, no steps
 *   { type: "cards",   id, steps: Step[], underTheHood? }   all step cards side by side, no graphic;
 *                      they slide in on arrival (step.enter: "left" | "right" | "bottom" to choose)
 *                      layout: "bubbles" shows them as full-width speech bubbles, alternating left/right;
 *                      a step's `image` is then drawn beside its bubble, on the other side
 *   graphic  key in src/graphics/index.js
 *   visual   what the visualisation should show (displayed by the placeholder)
 *
 * Step:     { text?, list?, ordered?, note?, visual?, image?, ...anything the graphic needs }
 *   image    picture shown for that step by the "image-steps" graphic (cross-fades between steps)
 *   list     bullet items; an array right after an item becomes its sub-list
 *   note     true = author's TODO note, styled differently
 *   icon     small illustration stuck on the card's top-left corner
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
import pheromoneMound from "../assets/illustrations/pheromone-mound.svg";
import ants from "../assets/illustrations/ants.svg";
import collectionRoute from "../assets/illustrations/collection-route.svg";
import livingRoom from "../assets/illustrations/living-room.svg";
import children from "../assets/illustrations/children.svg";
import italyBins from "../assets/illustrations/italy-bins.svg";
import garbageTruck from "../assets/illustrations/garbage-truck.svg";
import carRide from "../assets/illustrations/car-ride.svg";
import sorting from "../assets/illustrations/sorting.svg";
import clothDiaper from "../assets/illustrations/cloth-diaper.svg";
import bulb from "../assets/illustrations/bulb.svg";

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
    transitionArt: { src: pheromoneMound, side: "left" },
    title: "and diapers are really hard to recycle",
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
    transitionArt: { src: flock, side: "right" },
    sections: [
      {
        type: "scrolly",
        id: "evaluating-recycling-scrolly",
        graphic: "evaluating-recycling",
        visual: "What participation in a recycling programme would need, and what mothers told us.",
        // step.windows: two lit windows in the townscape, each with a speech bubble
        //   Window: { window?, title?, blocks }  (blocks as in underTheHood)
        //   window  fixed window id from townscape-windows.csv (e.g. "R07-F2-W1"); omit for a random one
        // step.image is used only if the graphic is switched back to the image-steps one
        steps: [
          {
            text: "Motherhood is busy, overwhelming and all consuming",
            image: kitchen,
            icon: bulb,
            ordered: true,
            windows: [
              { title: "Naomi, mom of 6 month old on maternity leave", blocks: [{ text: "Thank God she slept one hour and a half, so I'm. It was possible to to for me to build [furniture]…I can set up goals, but I have to be aware that the goals might not be reached." }] },
              {
                title: "Alessia, mother of two",
                blocks: [
                  { text: "…my life for me nowadays it's being a mom. At the morning, I work only five hours part-time work, and let's say all the time after my work, it's about my [daughter], family, house, these things." },
                  // {
                  //   list: [
                  //     "feeling of joyfulness but exhaustion",
                  //     "visibility & operating in short term plans/goals",
                  //     "needs rest & sleep",
                  //     "multi-tasker to finish chores",
                  //     "making decisions based off of their child's needs",
                  //   ],
                  // },
                ],
              },
            ],
            // list: [
            //   "the diaper recycling programme is “convenient” and easy for people to participate in -",
            //   ["what would they need in order to participate?", "what are the challenges in participating in such a programme?"],
            // ],
          },
          {
            text: "If there were a recycling programme, it should fit into their busy schedule and be made accessible by provding the tools for them to recycle at home as well as on the move",
            image: carRide,
            icon: bulb,
            windows: [
              {
                title: "Naomi, mother on maternity leave with six month old talking about her dream program",
                blocks: [{ text: "for diapers there was the possibility to to take them out every every night, and that was nice because of course so you don't have to store the pannolini, you didn't have to keep them in the house or or near the house, you you just can take them out every night." }],
              }
            ],
          },
          {
            text: "Diapers are a way to connect with their child and share responsibilities with their partner",
            image: livingRoom,
            icon: bulb,
            windows: [
              {
                title: "Mother and father sharing responsibilities",
                blocks: [
                  {
                    text: "Diapers are relevant topic in our family. It divides our roles as parents - dad manages poop/diapers and I manage other things",
                  },
                ],
              },
              {
                title: "Owen discussing how diapers are a way to connect with his child",
                blocks: [
                  {
                    text: "I take the dirty diaper, put it on the side, put a new clean diaper, and then after that, because I just interacted with him, he is now like, like more in need of like interacting with me."
                  }
                ]
              }
              // { blocks: [{ note: "TODO: second bubble for this card" }] },
            ],
          },
          {
            text: "Some parents are environmentally conscious but they still chose disposable diapers",
            image: children,
            icon: bulb,
            windows: [
              {
                title: "Noella, environmentally invested parent",
                blocks: [
                  {
                    text: "But I will also say that convenience is a big part of why we chose the the the plastic diapers in the end… like yes I I am very concerned about like the environment and our CO two footprint and and the washes and the changing of mattresse… it is also because in some aspect [single use diapers] it's cheap"
                  }
                ]
              },
              {
                title: "Piper - another mother",
                blocks: [
                  {
                    text: "I know for the environment [cloth is] the good one, but for me it's not very comfortable. I'm always in a rush. If I have to watch all the diapers and everything. I don't know.",
                  },
                ],
              },
            ],
          },
          // {
          //   text: "Municipality provides bins - but not enough to dispose all diapers",
          //   image: italyBins,
          // },
          {
            text: "There aren't enough accessible tools for parents to recycle diapers",
            image: italyBins,
            icon: bulb,
            windows: [
              {
                title: "An additional responsibility",
                blocks: [
                  {
                    text: "...a recycling programme is something I would be like, but it is also additional responsbility to gather bins and hand it over to a recycler. Maybe if they buy me the bin & pick them up, it could be nice",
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
            ],
          },
          // {
          //   text: "Separating out diapers and wet-wipes is a challenging because the needs of the recycling are specific",
          //   image: sorting,
          //   icon: bulb,
          //   windows: [
          //     { blocks: [{ note: "TODO: first bubble for this card" }] },
          //     { blocks: [{ note: "TODO: second bubble for this card" }] },
          //   ],
          // },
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
    id: "convenience-vs-env",
    title: "What if we can create an opportunity for parents to test, experiment and familiase themselves with environmentally conscious options?",
    transition: "...evaluating convenience with environmental consciousness",
    transitionArt: { src: italyMap, side: "left" },
    sections: [
      {
        // Full-width video (src/graphics/video.js): plays when clicked, pauses when scrolled away
        type: "figure",
        id: "convenience-vs-env-figure",
        graphic: "convenience-vs-env",
        aspectRatio: "16 / 9.6", // 1920×1080 video plus room for the caption underneath
        mobileAspectRatio: "16 / 11", // the caption takes a bigger share on narrow screens
        video: { src: evaluativePrototype, caption: "Evaluative prototype: cloth diaper delivery service" },
        underTheHood: {
          blocks: [{ text: "our prototype video..." }, { video: "Prototype video" }],
        },
      },
    ],
  },

  // 7 ────────────────────────────────────────────────────────────────────────
  {
    id: "reasons-for-rejection",
    title: "Because...",
    transition: "and parents rejected it...",
    transitionArt: { src: collectionRoute, side: "right" },
    sections: [
      {
        type: "cards",
        id: "reasons-for-rejection-cards",
        layout: "bubbles",
        steps: [
          {
            text: "I feel the thing where I'm feeling you're putting the effort is the thing that right now I find the least problematic about my diapers. Like I will still not use this because it's still not tap into the biggest issue that I have about diapers.",
            author: "Owen, father of 5 month old",
            image: children,
          },
          {
            text: "...in your video, the emphasis seems in that last part where ... you send them back and they get upcycle ..., which sounds cool, but ... [it] is not in my top five of biggest",
            author: "Aurora, mother of 5 month old",
            image: livingRoom,
          },
          {
            text: "I don't think I will buy secondhand underwear. ... it's a cultural thing, but ... scientifically ... [reused diapers does not have] zero bacteria and zero virus. ... for my baby whose skin is way more delicate than mine, I think I will question that even more",
            author: "Oliver, father of two year old",
            image: kitchen,
          },
          {
            text: "I would say ... going from ... non-reusable diapers to [cloth], and the next one is going from [cloth] to ... reusable ..., so that's ... the next level of ... reusability, which I think is more difficult to accept than going to [cloth].",
            author: "Oliver, father of two year old",
            image: clothDiaper,
          }
        ],
        underTheHood: {
          blocks: [{ text: "..." }],
        },
      },
    ],
  },

  // 8 ────────────────────────────────────────────────────────────────────────
  {
    id: "future-direction",
    title: "Our future direction",
    transition: "...and now",
    transitionArt: { src: ants, side: "left" },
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
