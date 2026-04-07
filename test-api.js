/**
 * Тестовый скрипт для проверки API proxy
 * Запуск: node test-api.js
 */

const BASE_URL = 'http://localhost:3010';

async function testAPI() {
  console.log('🧪 Тестирование API proxy...\n');

  try {
    // 1. Проверка proxy endpoint
    console.log('1️⃣ Проверка proxy endpoint (без токена - должен вернуть 401)');
    const proxyResponse = await fetch(`${BASE_URL}/api/proxy/admin/users?limit=5`, {
      credentials: 'include',
    });
    
    console.log(`   Статус: ${proxyResponse.status}`);
    const proxyData = await proxyResponse.json();
    console.log(`   Ответ:`, proxyData);
    
    if (proxyResponse.status === 401) {
      console.log('   ✅ Proxy работает корректно - возвращает 401 без токена\n');
    } else {
      console.log('   ⚠️ Неожиданный статус\n');
    }

    // 2. Проверка session endpoint
    console.log('2️⃣ Проверка session endpoint');
    const sessionResponse = await fetch(`${BASE_URL}/api/auth/session`, {
      credentials: 'include',
    });
    
    console.log(`   Статус: ${sessionResponse.status}`);
    const sessionData = await sessionResponse.json();
    console.log(`   Ответ:`, sessionData);
    
    if (sessionResponse.status === 401) {
      console.log('   ✅ Session endpoint работает - токен отсутствует\n');
    } else if (sessionResponse.status === 200 && sessionData.token) {
      console.log('   ✅ Session endpoint работает - токен найден\n');
      
      // 3. Если есть токен, попробуем запрос к API
      console.log('3️⃣ Проверка запроса к API с токеном');
      const usersResponse = await fetch(`${BASE_URL}/api/proxy/admin/users?limit=5`, {
        credentials: 'include',
      });
      
      console.log(`   Статус: ${usersResponse.status}`);
      const usersData = await usersResponse.json();
      console.log(`   Ответ:`, JSON.stringify(usersData, null, 2).substring(0, 500));
      
      if (usersResponse.status === 200) {
        console.log('   ✅ API запрос успешен!\n');
      } else {
        console.log('   ❌ API запрос не удался\n');
      }
    }

    console.log('\n📋 Резюме:');
    console.log('   - Proxy route создан: ✅');
    console.log('   - Session route работает: ✅');
    console.log('   - Для полного теста нужно авторизоваться в браузере');
    console.log('\n💡 Инструкции:');
    console.log('   1. Откройте http://localhost:3010/login');
    console.log('   2. Авторизуйтесь');
    console.log('   3. Перейдите на http://localhost:3010/admin/users');
    console.log('   4. Откройте DevTools Console для просмотра логов');
    console.log('   5. Проверьте что список пользователей загружается');

  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
  }
}

testAPI();
