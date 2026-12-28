// src/host/workspaces.ts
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
function snapshotWorkspaces(registry) {
	if (registry === void 0 || registry === null || typeof registry.list !== "function") return [];
	let raw;
	try {
		raw = registry.list();
	} catch {
		return [];
	}
	if (!Array.isArray(raw)) return [];
	const environments = registry.environments;
	if (environments === void 0 || typeof environments.mainDirectory !== "function") return [];
	const snapshots = [];
	for (const workspace of raw) {
		if (typeof workspace !== "object" || workspace === null) continue;
		const environmentId = workspace.defaultEnvironmentId;
		if (typeof environmentId !== "string" || environmentId === "") continue;
		let directory;
		try {
			directory = environments.mainDirectory(environmentId);
		} catch {
			continue;
		}
		if (typeof directory !== "string" || directory === "") continue;
		snapshots.push({
			id: workspace.id,
			title: workspace.title,
			path: directory
		});
	}
	return snapshots;
}
export { snapshotWorkspaces };
