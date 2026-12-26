import { ColumnsItem, Item } from '../types';

const isColumns = (item: Item): item is ColumnsItem => item.kind === 'columns';

export default isColumns;
