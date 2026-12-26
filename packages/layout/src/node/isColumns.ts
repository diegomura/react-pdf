import { SafeColumnsNode, SafeNode } from '../types';

const isColumns = (node: SafeNode): node is SafeColumnsNode =>
  !!(node as Partial<SafeColumnsNode>).isColumns;

export default isColumns;
