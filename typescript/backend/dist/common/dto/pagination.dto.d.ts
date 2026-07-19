export declare class PaginationDto {
    page: number;
    limit: number;
    get skip(): number;
}
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}
export declare function createPaginatedResponse<T>(data: T[], total: number, page: number, limit: number): PaginatedResponse<T>;
//# sourceMappingURL=pagination.dto.d.ts.map