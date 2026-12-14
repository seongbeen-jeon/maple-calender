export interface Schedule {
    id: number;
    title: string;
    startDate: string;
    endDate: string;
    description?: string | null;
    location?: string | null;
    isAllDay?: boolean;
}