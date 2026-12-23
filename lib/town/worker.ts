import { buildTown } from "./build";

// Modelling the town takes a few hundred milliseconds, so it happens off the main thread.
const town = buildTown();
const move: Transferable[] = [];
for (const part of Object.values(town)) for (const b of [part.solid, part.glass]) if (b) move.push(b.pos.buffer, b.nor.buffer, b.col.buffer);
(self as unknown as Worker).postMessage(town, move);
