import { google } from 'googleapis';
import knex from '#postgres/knex.js';
import env from '#config/env/env.js';

export class GoogleSheetsService {
    private sheets: any;
    private initialized: boolean = false;

    constructor() {
        try {
            if (env.GOOGLE_SHEETS_CREDENTIALS && env.GOOGLE_SHEETS_CREDENTIALS !== '{}') {
                const credentials = JSON.parse(env.GOOGLE_SHEETS_CREDENTIALS);
                const auth = new google.auth.GoogleAuth({
                    credentials,
                    scopes: ['https://www.googleapis.com/auth/spreadsheets']
                });
                this.sheets = google.sheets({ version: 'v4', auth });
                this.initialized = true;
                console.log('Google Sheets service initialized');
            } else {
                console.log('️ Google Sheets credentials not provided, service disabled');
            }
        } catch (error: any) {
            console.error(' Failed to initialize Google Sheets:', error?.message || error);
        }
    }

    async updateTariffsInSheets(): Promise<void> {
        if (!this.initialized || !env.GOOGLE_SHEET_IDS) {
            console.log('️ Google Sheets service not configured, skipping update');
            return;
        }

        try {
            //Получаем последние тарифы из БД, отсортированные по коэффициенту
            const tariffs = await knex('box_tariffs')
                .select('*')
                .orderBy('coefficient', 'asc')
                .limit(1000);

            if (tariffs.length === 0) {
                console.log('️ No tariffs to export');
                return;
            }

            console.log(`Exporting ${tariffs.length} tariffs to Google Sheets`);

            const headers = [
                ['Дата', 'Склад', 'Коэффициент', 'Доставка базовая', 'Доставка за литр', 
                 'Хранение база', 'Хранение за литр', 'Дата начала', 'Дата окончания']
            ];

            const rows = tariffs.map(t => [
                t.date,
                t.warehouse_name,
                t.coefficient,
                t.box_delivery_base,
                t.box_delivery_liter,
                t.box_storage_base,
                t.box_storage_liter,
                t.dt_next_box,
                t.dt_till_max
            ]);

            const values = [...headers, ...rows];
            
            const sheetIds = env.GOOGLE_SHEET_IDS.split(',').map(id => id.trim());
            
            for (const sheetId of sheetIds) {
                try {
                    await this.sheets.spreadsheets.values.clear({
                        spreadsheetId: sheetId,
                        range: 'stocks_coefs!A2:I',
                    });
                    await this.sheets.spreadsheets.values.update({
                        spreadsheetId: sheetId,
                        range: 'stocks_coefs!A1',
                        valueInputOption: 'RAW',
                        requestBody: { values }
                    });
                    
                    console.log(` Updated sheet ${sheetId} with ${tariffs.length} tariffs`);
                } catch (error: any) {
                    console.error(` Failed to update sheet ${sheetId}:`, error?.message || error);
                }
            }
        } catch (error: any) {
            console.error(' Error updating Google Sheets:', error?.message || error);
        }
    }
}
export const googleSheetsService = new GoogleSheetsService();