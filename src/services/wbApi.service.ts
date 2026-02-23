import axios from 'axios';
import knex from '#postgres/knex.js';
import env from '#config/env/env.js';
interface WarehouseTariff {
    warehouseName: string;
    boxDeliveryBase: string;
    boxDeliveryLiter: string;
    boxStorageBase: string;
    boxStorageLiter: string;
    boxDeliveryCoefExpr?: string;
    geoName?: string;
}
interface WbApiResponse {
    response: {
        data: {
            dtNextBox?: string;
            dtTillMax?: string;
            warehouseList: WarehouseTariff[];
        }
    }
}
export class WbApiService {
    private readonly apiUrl = 'https://common-api.wildberries.ru/api/v1/tariffs/box';
    
    private parseNumber(value: string): number {
        if (!value || value === '-') return 0;
        return parseFloat(value.replace(',', '.'));
    }
    async fetchAndSaveTariffs(): Promise<void> {
        try {
            const today = new Date().toISOString().split('T')[0];
            
            console.log(`[${new Date().toISOString()}] Fetching tariffs for date: ${today}`);
            
            const response = await axios.get<WbApiResponse>(this.apiUrl, {
                headers: { 
                    'Authorization': `Bearer ${env.WB_API_KEY}`
                },
                params: {
                    date: today
                },
                timeout: 10000
            });
            const data = response.data;
            if (data.response?.data?.warehouseList) {
                const warehouses = data.response.data.warehouseList;
                console.log(`Received ${warehouses.length} warehouse tariffs`);
                let savedCount = 0;
                for (const warehouse of warehouses) {
                    if (warehouse.boxDeliveryBase === '-' || warehouse.boxStorageBase === '-') {
                        continue;
                    }
                    const record = {
                        date: today,
                        dt_next_box: data.response.data.dtNextBox || today,
                        dt_till_max: data.response.data.dtTillMax || today,
                        warehouse_name: warehouse.warehouseName,
                        box_delivery_and_storage_expr: warehouse.boxDeliveryCoefExpr || '0',
                        box_delivery_base: this.parseNumber(warehouse.boxDeliveryBase),
                        box_delivery_liter: this.parseNumber(warehouse.boxDeliveryLiter),
                        box_storage_base: this.parseNumber(warehouse.boxStorageBase),
                        box_storage_liter: this.parseNumber(warehouse.boxStorageLiter),
                        coefficient: this.parseNumber(warehouse.boxDeliveryCoefExpr || '0')
                    };
                    
                    await knex('box_tariffs')
                        .insert(record)
                        .onConflict(['date', 'warehouse_name'])
                        .merge();
                    
                    savedCount++;
                }
                
                console.log(`[${new Date().toISOString()}] Successfully saved/updated ${savedCount} tariffs for ${today}`);
            }
        } catch (error) {
            console.error('Error fetching tariffs:', error);
            throw error;
        }
    }
}
export const wbApiService = new WbApiService();