type CursorRow = {id:string;mission_date:string};
export const ARCHIVE_PAGE_SIZE: number;
export function buildOlderQuestFilter(row?: CursorRow): string|null;
export function archivePage<T extends CursorRow>(rows: T[]): {page:T[];cursor:string|null};
export function mergeQuestArchive<T extends CursorRow>(current: T[], next:T[]): T[];
