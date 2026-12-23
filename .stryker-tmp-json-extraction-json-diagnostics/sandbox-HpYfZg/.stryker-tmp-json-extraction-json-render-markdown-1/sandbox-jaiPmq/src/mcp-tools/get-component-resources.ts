// @ts-nocheck
// 
import type { ResourceNode } from '../graph/graph-types.js';
import { routeBelongsToComponent } from './component-routes.js';
import type { GraphToolContext } from './context.js';

export const COMPONENT_RESOURCES_RESPONSE_MAX_BYTES = 40_000;
export type GetComponentResourcesOptions = { offset?: number };

export type GetComponentResourcesResult = {
  available: boolean;
  message: string | null;
  component: string;
  found: boolean;
  resources: ResourceNode[];
  truncated: boolean;
  matchingResourceCount: number;
  offset: number;
  nextOffset: number | null;
};

/** Compact resource listing (images/videos/token-tables/status-tables) for a component's routes, from graph/resources.json. */
export function getComponentResources(context: GraphToolContext, componentName: string, options: GetComponentResourcesOptions = {}): GetComponentResourcesResult {
  const offset = Math.max(0, Math.floor(options.offset ?? 0));
  if (!context.resourceGraph) {
    return {
      available: false,
      message: 'Material 3 documentation graph (graph/resources.json) is not available yet. Run refresh_material_docs, then retry.',
      component: componentName,
      found: false,
      resources: [],
      truncated: false, matchingResourceCount: 0, offset, nextOffset: null,
    };
  }

  const matched = context.resourceGraph.resources.filter((resource) =>
    resource.routes.some((route) => routeBelongsToComponent(route, componentName))
  );

  if (matched.length === 0) {
    return { available: true, message: `No resources found for component: ${componentName}`, component: componentName, found: false, resources: [], truncated: false, matchingResourceCount: 0, offset, nextOffset: null };
  }

  const resources: ResourceNode[] = [];
  for (const resource of matched.slice(offset)) {
    resources.push(resource);
    const size = Buffer.byteLength(JSON.stringify({ available: true, message: null, component: componentName, found: true, resources, truncated: false, matchingResourceCount: matched.length, offset, nextOffset: null }));
    if (size > COMPONENT_RESOURCES_RESPONSE_MAX_BYTES - 512) {
      if (resources.length > 1) resources.pop();
      break;
    }
  }
  const nextOffset = offset + resources.length < matched.length ? offset + resources.length : null;
  const truncated = nextOffset !== null;
  return { available: true, message: truncated ? `Response limited to ${resources.length} resources to stay within 40 KB. ${matched.length - offset - resources.length} resources remain; request offset ${nextOffset} to continue.` : null, component: componentName, found: true, resources, truncated, matchingResourceCount: matched.length, offset, nextOffset };
}
