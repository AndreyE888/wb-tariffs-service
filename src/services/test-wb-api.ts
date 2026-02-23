import axios from 'axios';
import env from '#config/env/env.js';

async function testWbApi() {
    const today = new Date().toISOString().split('T')[0];
    
    console.log('🔍 ТЕСТИРОВАНИЕ WB API');
    console.log('=====================');
    console.log(`📅 Дата: ${today}`);
    console.log(`🔑 Токен: ${env.WB_API_KEY ? '✅ установлен' : '❌ не установлен'}`);
    console.log('');

    try {
        console.log('📡 Отправляем запрос к API...');
        
        const response = await axios.get('https://common-api.wildberries.ru/api/v1/tariffs/box', {
            headers: { 
                'Authorization': `Bearer ${env.WB_API_KEY}`
            },
            params: {
                date: today
            },
            timeout: 10000 // 10 секунд таймаут
        });

        console.log('✅ СТАТУС:', response.status);
        console.log('✅ ЗАГОЛОВКИ:', response.headers['content-type']);
        console.log('');
        console.log('📦 ДАННЫЕ:');
        console.log(JSON.stringify(response.data, null, 2));
        
        // Проверяем структуру ответа
        if (response.data?.response?.data?.warehouseList) {
            console.log('');
            console.log(`✅ Найдено складов: ${response.data.response.data.warehouseList.length}`);
            console.log('Первый склад:', response.data.response.data.warehouseList[0]);
        }

    } catch (error: any) {
        console.error('❌ ОШИБКА:');
        
        if (error.response) {
            // Ошибка от сервера (4xx, 5xx)
            console.error('Статус:', error.response.status);
            console.error('Статус текст:', error.response.statusText);
            console.error('Данные:', error.response.data);
            
            if (error.response.status === 401) {
                console.error('');
                console.error('🔑 ПРОБЛЕМА С ТОКЕНОМ!');
                console.error('Возможно:');
                console.error('- Токен просрочен');
                console.error('- Токен неправильный');
                console.error('- Нужен Bearer префикс');
            }
        } else if (error.request) {
            // Запрос был отправлен, но нет ответа
            console.error('Нет ответа от сервера. Проверьте интернет и URL');
        } else {
            // Ошибка при настройке запроса
            console.error('Ошибка:', error.message);
        }
    }
}

testWbApi();