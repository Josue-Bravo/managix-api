import { AssetOperationalStatus } from "../../common/enum/AssetOperationalStatus.enum.js";

export interface Asset {
    id: number;
    name: string;
    categoryId: number;
    sectorId: number;
    operationalStatus: AssetOperationalStatus;
    description?: string;
}