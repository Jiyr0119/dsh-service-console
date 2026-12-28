/**
 * DSH 0.4 workspace snapshot for ownership inference.
 *
 * DSH 0.4 removed `Workspace.path`; a workspace owns an environment and its
 * main directory is read through `workspaceRegistry.environments.mainDirectory(
 * workspace.defaultEnvironmentId)` (see the `workspace-environment` upgrade
 * guide). The rest of this plugin only needs `{ id, path, title }`, so this
 * module translates the 0.4 registry into that internal snapshot.
 */
import type { WorkspaceLike } from './types';
/** DSH 0.4 `Workspace` subset read by this plugin. */
export interface RegistryWorkspace {
    readonly id?: string;
    readonly title?: string;
    readonly defaultEnvironmentId?: string;
}
/** DSH 0.4 `EnvironmentStore` subset read by this plugin. */
export interface WorkspaceEnvironmentsLike {
    mainDirectory(id: string): string;
}
/** DSH 0.4 `WorkspaceRegistry` subset read by this plugin. */
export interface WorkspaceRegistryLike {
    list(): readonly RegistryWorkspace[];
    readonly environments?: WorkspaceEnvironmentsLike;
}
/**
 * Resolve the registry's workspaces into the ownership snapshot.
 *
 * Each workspace is resolved independently so one inconsistent/missing
 * environment never drops the others. A workspace whose main directory cannot
 * be read is skipped (it cannot attribute processes); a missing registry, a
 * failing `list()`, or a missing `environments` store degrades to an empty
 * snapshot instead of failing the scan.
 *
 * @param registry optional `ctx.workspaceRegistry` service (DSH 0.4 shape)
 * @returns workspaces with their default environment's main directory as `path`
 */
export declare function snapshotWorkspaces(registry: WorkspaceRegistryLike | undefined | null): WorkspaceLike[];
