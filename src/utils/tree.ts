import type { TreeInstance } from 'element-plus'

export function matchesTreeName(name: string, pattern: string) {
  return Boolean(pattern) && name.toLowerCase().includes(pattern.toLowerCase())
}

export function expandTreeMatches(
  tree: TreeInstance | null | undefined,
  nodes: Api.Setting.MenuTree[],
  pattern: string,
) {
  if (!tree || !pattern) return
  function visit(node: Api.Setting.MenuTree): boolean {
    const childMatches = (node.children || []).map(visit).some(Boolean)
    if (childMatches) tree!.getNode(node.id)?.expand()
    return childMatches || matchesTreeName(node.name, pattern)
  }
  nodes.forEach(visit)
}
