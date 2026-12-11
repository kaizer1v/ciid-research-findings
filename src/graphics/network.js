import * as d3 from "d3";

/**
 * System network graph (directed).
 *
 * Layout: nodes sit in columns along the flow and in rows ("lanes"). Wide containers flow
 * left → right; tall ones flow top → bottom (rows become columns).
 *
 * Section options:
 *   chains  arrays of node names; each consecutive pair becomes a link
 *           e.g. [["parents", "babies", "diapers"], ["older adults", "diapers"]]
 *   rows    optional explicit rows (top → bottom): [["raw materials", ...], ["parents", ...]].
 *           Nodes not listed fall back to the row of the first chain they appear in.
 *   links   optional extra links: [{ source, target }]
 *   center  optional node name to put at the centre. Columns then count steps from it:
 *           nodes that lead to it on one side, nodes that follow it on the other.
 *           Without it, columns count from the start of the flow.
 *
 * Step options:
 *   highlight  node names to emphasise for that step (links between them too); omit = whole graph
 *   addChains  extra chains this step introduces. They stay for later steps and go away when
 *              scrolling back up. New nodes and links fade in.
 *
 * A link that closes a loop (e.g. recycling back into manufacturing) is drawn as an arc around the
 * outside of the graph. Nodes can be dragged; hovering a node highlights its connections.
 * Highlighted nodes grow and turn green; highlighted links get thicker, green strokes and arrows.
 */
const NODE_R = 9;
const NODE_R_ACTIVE = 15; // radius of a highlighted node
const LINE_H = 15; // label line height (px)
const FADE_MS = 600;

/** Greedy word wrap for labels: "diaper manufacturers" → ["diaper", "manufacturers"] */
function wrap(label, max = 12) {
  const lines = [];
  label.split(" ").forEach((word) => {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  });
  return lines;
}

const linkKey = (l) => `${l.source}→${l.target}`;

/** Structure of the graph: columns, rows and loop-closing ("back") links. Positions come later. */
function buildGraph({ chains = [], links: extra = [], rows = [], center }) {
  const pairs = [
    ...chains.flatMap((chain) => d3.pairs(chain).map(([source, target]) => ({ source, target }))),
    ...extra,
  ];
  const links = Array.from(new Map(pairs.map((l) => [linkKey(l), { ...l }])).values());
  const names = Array.from(new Set(links.flatMap((l) => [l.source, l.target])));
  const out = new Map(names.map((n) => [n, links.filter((l) => l.source === n)]));
  const hasIncoming = (n) => links.some((l) => l.target === n);

  // Loop-closing links: depth-first search from the start nodes; a link back to a node that is
  // still on the current path closes a loop.
  const state = new Map(); // 1 = on path, 2 = done
  const visit = (n) => {
    state.set(n, 1);
    out.get(n).forEach((l) => {
      if (state.get(l.target) === 1) l.back = true;
      else if (!state.get(l.target)) visit(l.target);
    });
    state.set(n, 2);
  };
  [...names.filter((n) => !hasIncoming(n)), ...names].forEach((n) => !state.get(n) && visit(n));
  const flow = links.filter((l) => !l.back);

  // Rank = longest path from a start node, ignoring loop-closing links
  const rank = new Map(names.map((n) => [n, 0]));
  for (let i = 0; i < names.length; i++) {
    let changed = false;
    flow.forEach(({ source, target }) => {
      if (rank.get(target) < rank.get(source) + 1) {
        rank.set(target, rank.get(source) + 1);
        changed = true;
      }
    });
    if (!changed) break;
  }

  // Lane (row): explicit `rows` first, otherwise the first chain the node appears in;
  // then renumber so there are no empty rows.
  const rawLane = (id) => {
    const r = rows.findIndex((row) => row.includes(id));
    return r >= 0 ? r : rows.length + Math.max(0, chains.findIndex((c) => c.includes(id)));
  };
  const laneIndex = new Map(
    Array.from(new Set(names.map(rawLane)))
      .sort((a, b) => a - b)
      .map((lane, i) => [lane, i])
  );
  const lane = new Map(names.map((id) => [id, laneIndex.get(rawLane(id))]));

  // Column
  const col = new Map();
  const centered = !!center && names.includes(center);
  if (centered) {
    // steps from the centre: after it = positive, before it = negative
    const bfs = (start, next) => {
      const dist = new Map([[start, 0]]);
      const queue = [start];
      while (queue.length) {
        const n = queue.shift();
        next(n).forEach((m) => {
          if (!dist.has(m)) {
            dist.set(m, dist.get(n) + 1);
            queue.push(m);
          }
        });
      }
      return dist;
    };
    const down = bfs(center, (n) => flow.filter((l) => l.source === n).map((l) => l.target));
    const up = bfs(center, (n) => flow.filter((l) => l.target === n).map((l) => l.source));
    names.forEach((n) => {
      if (down.has(n)) col.set(n, down.get(n));
      else if (up.has(n)) col.set(n, -up.get(n));
      else col.set(n, rank.get(n) - rank.get(center)); // not connected to the centre
    });
  } else {
    names.forEach((n) => col.set(n, rank.get(n)));
  }

  // Pull start nodes next to what they feed instead of leaving them far out:
  // one column before the target if in the same row, otherwise directly above/below it.
  names.forEach((n) => {
    if (hasIncoming(n)) return;
    const targets = flow.filter((l) => l.source === n).map((l) => l.target);
    if (!targets.length) return;
    const first = d3.least(targets, (t) => col.get(t));
    col.set(n, col.get(first) - (lane.get(first) === lane.get(n) ? 1 : 0));
  });

  const nodes = names.map((id) => ({
    id,
    col: col.get(id),
    lane: lane.get(id),
    isSource: !hasIncoming(id),
    isSink: !links.some((l) => l.source === id),
  }));
  return { nodes, links, centered, center };
}

export function networkGraphic(container, { section } = {}) {
  const spec = section ?? {};
  const steps = spec.steps ?? [];
  const markerId = `arrow-${Math.random().toString(36).slice(2, 8)}`;
  const activeMarkerId = `${markerId}-active`;

  const svg = container.append("svg").attr("class", "network");
  const defs = svg.append("defs");
  // Arrowheads scale with the stroke, so the highlighted one (thicker stroke) is drawn smaller
  [
    [markerId, 7, "network__arrow"],
    [activeMarkerId, 4, "network__arrow network__arrow--active"],
  ].forEach(([id, size, cls]) =>
    defs
      .append("marker")
      .attr("id", id)
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 10)
      .attr("markerWidth", size)
      .attr("markerHeight", size)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-4L10,0L0,4Z")
      .attr("class", cls)
  );
  const linkLayer = svg.append("g").attr("class", "network__links");
  const nodeLayer = svg.append("g").attr("class", "network__nodes");

  // Node objects persist across updates so existing nodes keep their positions
  const nodeById = new Map();
  let graph = { nodes: [], links: [] };
  let nodes = [];
  let links = [];
  let nodeSel = nodeLayer.selectAll("g");
  let linkSel = linkLayer.selectAll("path");
  let currentKey = null;

  // ---- Highlighting ---------------------------------------------------------
  // A step can highlight a set of nodes; hovering/focusing a node temporarily shows its
  // neighbourhood instead, and the step's highlight returns afterwards.
  const connected = (a, l) => l.source === a || l.target === a;
  let stepNodes = null; // Set of node ids from the active step, or null

  function applyHighlight(nodeIds, linkTest) {
    svg.classed("is-focused", !!nodeIds);
    nodeSel.classed("is-active", (n) => !!nodeIds && nodeIds.has(n.id));
    linkSel
      .classed("is-active", (l) => !!nodeIds && linkTest(l))
      .attr("marker-end", (l) => `url(#${nodeIds && linkTest(l) ? activeMarkerId : markerId})`);
    // Highlighted nodes grow; arrows follow the radius (see linkPath), so ease it in step with them
    nodes.forEach((n) => (n.r = nodeIds && nodeIds.has(n.id) ? NODE_R_ACTIVE : NODE_R));
    nodeSel.select("circle").transition().duration(250).attr("r", (n) => n.r);
    placeLabels();
    sim.alpha(Math.max(sim.alpha(), 0.05)).restart(); // redraws arrow ends while the radius changes
  }
  function showStep() {
    applyHighlight(stepNodes, (l) => stepNodes.has(l.source.id) && stepNodes.has(l.target.id));
  }
  function showNeighbourhood(d) {
    const ids = new Set([d.id]);
    links.forEach((l) => connected(d, l) && (ids.add(l.source.id), ids.add(l.target.id)));
    applyHighlight(ids, (l) => connected(d, l));
  }

  // ---- Layout ----------------------------------------------------------------
  let width = 0;
  let height = 0;
  const pad = { x: 80, y: 50 };
  const vertical = () => height > width;

  function computeTargets() {
    const ns = graph.nodes;
    if (!ns.length) return;
    const laneCount = (d3.max(ns, (d) => d.lane) ?? 0) + 1;
    // "along" = direction of flow, "across" = rows
    const alongLen = vertical() ? height : width;
    const acrossLen = vertical() ? width : height;
    const alongPad = vertical() ? pad.y : pad.x;
    const acrossPad = vertical() ? pad.x / 2 : pad.y;
    let along;
    let across;
    if (graph.centered) {
      const c = ns.find((d) => d.id === graph.center);
      const reach = d3.max(ns, (d) => Math.abs(d.col - c.col)) || 1;
      const colStep = (alongLen / 2 - alongPad) / reach;
      along = (d) => alongLen / 2 + (d.col - c.col) * colStep;
      const laneReach = Math.max(c.lane, laneCount - 1 - c.lane, 1);
      const laneStep = (acrossLen / 2 - acrossPad) / laneReach;
      across = (d) => acrossLen / 2 + (d.lane - c.lane) * laneStep;
    } else {
      const [minCol, maxCol] = d3.extent(ns, (d) => d.col);
      const span = maxCol - minCol || 1;
      along = (d) => alongPad + ((d.col - minCol) / span) * Math.max(0, alongLen - 2 * alongPad);
      across = (d) => acrossPad + ((d.lane + 0.5) / laneCount) * Math.max(0, acrossLen - 2 * acrossPad);
    }
    nodes.forEach((d) => {
      d.tx = vertical() ? across(d) : along(d);
      d.ty = vertical() ? along(d) : across(d);
    });
  }

  function placeLabels() {
    // Horizontal layout: alternate labels above/below so neighbours' labels don't overlap
    nodeSel
      .select(".network__label")
      .transition()
      .duration(250)
      .attr("y", (d) => {
        const r = d.r ?? NODE_R;
        return !vertical() && Math.abs(d.col) % 2 ? -(r + 8) - (d.labelLines.length - 1) * LINE_H : r + 16;
      });
  }

  const sim = d3
    .forceSimulation()
    .force("x", d3.forceX((d) => d.tx).strength(0.8))
    .force("y", d3.forceY((d) => d.ty).strength(0.8))
    .force("collide", d3.forceCollide(34))
    .on("tick", ticked);

  function linkPath(l) {
    const { x: x1, y: y1 } = l.source;
    const { x: x2, y: y2 } = l.target;
    if (l.back) {
      // Loop-closing link: arc around the outside, on the side of the first row
      const k = Math.max(40, (vertical() ? Math.min(x1, x2) : Math.min(y1, y2)) * 0.9);
      const [c1x, c1y, c2x, c2y] = vertical() ? [x1 - k, y1, x2 - k, y2] : [x1, y1 - k, x2, y2 - k];
      const tdx = x2 - c2x;
      const tdy = y2 - c2y;
      const tlen = Math.hypot(tdx, tdy) || 1;
      const tx = x2 - (tdx / tlen) * ((l.target.r ?? NODE_R) + 3);
      const ty = y2 - (tdy / tlen) * ((l.target.r ?? NODE_R) + 3);
      return `M${x1},${y1}C${c1x},${c1y} ${c2x},${c2y} ${tx},${ty}`;
    }
    // Gentle curve; end the arrow at the target circle's edge
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const tx = x2 - (dx / dist) * ((l.target.r ?? NODE_R) + 3);
    const ty = y2 - (dy / dist) * ((l.target.r ?? NODE_R) + 3);
    const r = dist * 2.5;
    return `M${x1},${y1}A${r},${r} 0 0,1 ${tx},${ty}`;
  }

  function ticked() {
    nodes.forEach((d) => {
      d.x = Math.max(pad.x / 2, Math.min(width - pad.x / 2, d.x));
      d.y = Math.max(pad.y, Math.min(height - pad.y, d.y));
    });
    linkSel.attr("d", linkPath);
    nodeSel.attr("transform", (d) => `translate(${d.x},${d.y})`);
  }

  const drag = d3
    .drag()
    .on("start", (event, d) => {
      if (!event.active) sim.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on("end", (event, d) => {
      if (!event.active) sim.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });

  const fadeIn = (sel) =>
    sel
      .style("opacity", 0)
      .transition()
      .duration(FADE_MS)
      .style("opacity", 1)
      .on("end", function () {
        d3.select(this).style("opacity", null); // hand opacity back to the CSS highlight rules
      });

  /** Rebuild the graph for the chains active at step `index`, keeping existing node positions. */
  function setData(index) {
    const added = steps.slice(0, index + 1).flatMap((s) => s.addChains ?? []);
    const key = JSON.stringify(added);
    if (key === currentKey) return;
    const firstRender = currentKey === null;
    currentKey = key;

    graph = buildGraph({ ...spec, chains: [...(spec.chains ?? []), ...added] });
    nodes = graph.nodes.map((n) => {
      const existing = nodeById.get(n.id);
      return existing ? Object.assign(existing, n) : n;
    });
    nodeById.clear();
    nodes.forEach((n) => nodeById.set(n.id, n));
    links = graph.links.map((l) => ({ ...l, source: nodeById.get(l.source), target: nodeById.get(l.target) }));

    computeTargets();
    nodes.forEach((d) => {
      if (d.x == null) {
        d.x = d.tx;
        d.y = d.ty;
      }
    });

    linkSel = linkLayer
      .selectAll("path")
      .data(links, (l) => `${l.source.id}→${l.target.id}`)
      .join(
        (enter) => {
          const p = enter.append("path").attr("marker-end", `url(#${markerId})`);
          return firstRender ? p : p.call(fadeIn);
        },
        (update) => update,
        (exit) => exit.transition().duration(FADE_MS / 2).style("opacity", 0).remove()
      )
      .attr("class", (l) => `network__link${l.back ? " is-loop" : ""}`);

    nodeSel = nodeLayer
      .selectAll("g")
      .data(nodes, (d) => d.id)
      .join(
        (enter) => {
          const g = enter.append("g").attr("tabindex", 0);
          g.append("circle").attr("r", NODE_R);
          g.append("text")
            .attr("class", "network__label")
            .attr("text-anchor", "middle")
            .each(function (d) {
              d.labelLines = wrap(d.id);
            })
            .selectAll("tspan")
            .data((d) => d.labelLines)
            .join("tspan")
            .attr("x", 0)
            .attr("dy", (_, i) => (i ? LINE_H : 0))
            .text((line) => line);
          g.on("mouseenter focus", (_, d) => showNeighbourhood(d)).on("mouseleave blur", showStep);
          g.call(drag);
          return firstRender ? g : g.call(fadeIn);
        },
        (update) => update,
        (exit) => exit.transition().duration(FADE_MS / 2).style("opacity", 0).remove()
      )
      .attr("class", (d) => `network__node${d.isSource ? " is-source" : ""}${d.isSink ? " is-sink" : ""}`)
      .attr("aria-label", (d) => {
        const from = links.filter((l) => l.target === d).map((l) => l.source.id);
        const to = links.filter((l) => l.source === d).map((l) => l.target.id);
        return `${d.id}${from.length ? `, from ${from.join(", ")}` : ""}${to.length ? `, to ${to.join(", ")}` : ""}`;
      });

    placeLabels();
    sim.nodes(nodes);
    sim.alpha(0.6).restart();
  }

  function resize() {
    ({ width, height } = container.node().getBoundingClientRect());
    svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", width).attr("height", height);
    computeTargets();
    placeLabels();
    sim.alpha(0.8).restart();
  }

  ({ width, height } = container.node().getBoundingClientRect());
  setData(0);
  resize();

  return {
    update(step, index = 0) {
      setData(index);
      stepNodes = step?.highlight?.length ? new Set(step.highlight) : null;
      showStep();
    },
    resize,
  };
}
