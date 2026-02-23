import knex from '#postgres/knex.js';
import { wbApiService } from './services/wbApi.service.js';
import { googleSheetsService } from './services/googleSheets.service.js';

console.log('Starting WB Tariffs Service...');


try {
    console.log('Running migrations...');
    await knex.migrate.latest();
    console.log('Migrations completed');
} catch (error) {
    console.error('Migrations failed:', error);
    process.exit(1);
}

const hourlyUpdate = async () => {
    try {
        console.log('Hourly update started...');
        await wbApiService.fetchAndSaveTariffs();
        console.log('Hourly update completed');
    } catch (error) {
        console.error('Hourly update failed:', error);
    }
};

const sheetsUpdate = async () => {
    try {
        console.log('Google Sheets update started...');
        await googleSheetsService.updateTariffsInSheets();
        console.log('Google Sheets update completed');
    } catch (error) {
        console.error('Google Sheets update failed:', error);
    }
};

console.log('Initial fetch...');
await hourlyUpdate();
console.log('Initial sheets update...');
await sheetsUpdate();


setInterval(hourlyUpdate, 60 * 60 * 1000); ////обновление каждый час

setInterval(sheetsUpdate, 6 * 60 * 60 * 1000);//обновление каждые 6 часов

console.log('Service started. Listening for updates...');