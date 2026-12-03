import { breadthFirstSearchSample } from "./breadthFirstSearch";
import { dijkstraSample } from "./dijkstra";

/** A preloaded, editable algorithm shown in the editor. */
export interface SampleDefinition {
  id: string;
  label: string;
  code: string;
}

/** Add samples here; the picker and initial editor content read from this list. */
export const samples = [
  {
    id: "bfs",
    label: "Breadth-first search",
    code: breadthFirstSearchSample,
  },
  {
    id: "dijkstra",
    label: "Dijkstra shortest path",
    code: dijkstraSample,
  },
] as const satisfies readonly SampleDefinition[];

export type Sample = (typeof samples)[number];
export type SampleId = Sample["id"];

export const defaultSample = samples[0];

export function findSample(id: string): Sample | undefined {
  return samples.find((sample) => sample.id === id);
}
