// =================== НАСТРОЙКИ ===================
const BOT_TOKEN = '8381986284:AAHhJWbm3b0dAep7lpIw2porfmQEt2-vvw0';
const ADMIN_CHAT_ID = 7725796090; // Твой ID
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

// =================== ФУНКЦИИ ОТПРАВКИ ===================

// Основная функция отправки заказа
async function sendOrderToBot(orderData) {
    try {
        console.log('📡 Отправка заказа в Telegram...');
        
        // Формируем сообщение
        const messageText = `
🛒 *НОВЫЙ ЗАКАЗ!*

📦 *Товар:* ${orderData.product}
📊 *Количество:* ${orderData.quantity}
💰 *Сумма:* ${orderData.total} ${orderData.currency}
👤 *Username:* @${orderData.username}
💳 *Способ оплаты:* ${orderData.payment_name}
📅 *Время:* ${orderData.timestamp}

*Ожидает оплаты и подтверждения!*
        `.trim();
        
        // 1. Отправляем текстовое сообщение
        const messageResponse = await fetch(`${API_URL}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: ADMIN_CHAT_ID,
                text: messageText,
                parse_mode: 'Markdown'
            })
        });
        
        const messageResult = await messageResponse.json();
        
        if (!messageResult.ok) {
            throw new Error(messageResult.description || 'Ошибка отправки сообщения');
        }
        
        console.log('✅ Сообщение отправлено');
        
        // 2. Если есть скриншот, отправляем его
        if (orderData.screenshot && orderData.screenshot.startsWith('data:image')) {
            try {
                await sendScreenshot(orderData.screenshot, messageResult.result.message_id);
                console.log('✅ Скриншот отправлен');
            } catch (screenshotError) {
                console.warn('⚠️ Не удалось отправить скриншот:', screenshotError);
                // Продолжаем выполнение даже если скриншот не отправился
            }
        }
        
        return {
            success: true,
            message: '✅ Заказ успешно отправлен администратору!'
        };
        
    } catch (error) {
        console.error('❌ Ошибка отправки заказа:', error);
        return {
            success: false,
            message: '❌ Ошибка отправки. Попробуй еще раз или напиши @N3_ART'
        };
    }
}

// Отправка скриншота
async function sendScreenshot(screenshotBase64, replyToMessageId) {
    try {
        // Преобразуем base64 в blob
        const base64Data = screenshotBase64.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/jpeg' });
        
        // Создаем FormData
        const formData = new FormData();
        formData.append('chat_id', ADMIN_CHAT_ID);
        formData.append('photo', blob, 'screenshot.jpg');
        formData.append('caption', '📸 Скриншот оплаты');
        formData.append('reply_to_message_id', replyToMessageId);
        
        // Отправляем фото
        const response = await fetch(`${API_URL}/sendPhoto`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        if (!result.ok) {
            throw new Error(result.description || 'Ошибка отправки фото');
        }
        
    } catch (error) {
        throw error;
    }
}

// =================== ОБРАБОТКА ОТПРАВКИ ===================

// Главная функция для отправки из формы
async function submitOrderFromForm(orderData) {
    try {
        // Показываем состояние загрузки
        if (typeof window.showLoading === 'function') {
            window.showLoading();
        }
        
        // Отправляем заказ
        const result = await sendOrderToBot(orderData);
        
        if (result.success) {
            // Сохраняем в историю
            saveOrderToHistory(orderData);
            
            return result;
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('❌ Ошибка обработки заказа:', error);
        return {
            success: false,
            message: error.message || 'Неизвестная ошибка'
        };
    }
}

// =================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===================

// Сохранение заказа в историю
function saveOrderToHistory(orderData) {
    try {
        let history = JSON.parse(localStorage.getItem('artstars_orders') || '[]');
        
        const order = {
            ...orderData,
            id: Date.now(),
            date: new Date().toISOString(),
            status: 'sent'
        };
        
        // Убираем скриншот из истории для экономии места
        delete order.screenshot;
        
        history.unshift(order);
        
        // Ограничиваем историю 50 заказами
        if (history.length > 50) {
            history = history.slice(0, 50);
        }
        
        localStorage.setItem('artstars_orders', JSON.stringify(history));
        
        console.log('📝 Заказ сохранен в историю');
        
    } catch (error) {
        console.warn('⚠️ Не удалось сохранить историю:', error);
    }
}

// Получение истории заказов
function getOrderHistory() {
    try {
        return JSON.parse(localStorage.getItem('artstars_orders') || '[]');
    } catch (error) {
        console.warn('⚠️ Не удалось загрузить историю:', error);
        return [];
    }
}

// Очистка истории заказов
function clearOrderHistory() {
    try {
        localStorage.removeItem('artstars_orders');
        console.log('🗑️ История заказов очищена');
        return true;
    } catch (error) {
        console.error('❌ Ошибка очистки истории:', error);
        return false;
    }
}

// Сброс формы заказа
function resetOrderForm() {
    try {
        // Сбрасываем переменные
        if (window.currentProduct) window.currentProduct = 'stars';
        if (window.currentPremium) window.currentPremium = 3;
        if (window.currentPayment) window.currentPayment = 'crypto_bot';
        if (window.screenshot) window.screenshot = null;
        
        // Сбрасываем UI
        if (typeof window.resetOrderForm === 'function') {
            window.resetOrderForm();
        }
        
        console.log('🔄 Форма сброшена');
        
    } catch (error) {
        console.warn('⚠️ Ошибка сброса формы:', error);
    }
}

// Функция для тестирования
async function testOrderSubmission() {
    console.log('🧪 Тестирование отправки заказа...');
    
    const testOrder = {
        product: 'Звезды',
        quantity: 1000,
        total: 1450,
        currency: 'RUB',
        username: 'test_user',
        payment_name: 'Crypto Bot',
        timestamp: new Date().toLocaleString('ru-RU'),
        screenshot: null
    };
    
    try {
        const result = await submitOrderFromForm(testOrder);
        console.log('Результат теста:', result);
        
        if (result.success) {
            console.log('✅ Тест пройден успешно!');
        } else {
            console.log('❌ Тест не пройден:', result.message);
        }
        
        return result;
        
    } catch (error) {
        console.error('❌ Ошибка тестирования:', error);
        return { success: false, message: error.message };
    }
}

// =================== ИНИЦИАЛИЗАЦИЯ ===================

// Проверяем доступность API Telegram
async function checkTelegramAPI() {
    try {
        const response = await fetch(`${API_URL}/getMe`);
        const result = await response.json();
        
        if (result.ok) {
            console.log('✅ Telegram API доступен. Бот:', result.result.username);
            return true;
        } else {
            console.warn('⚠️ Telegram API недоступен:', result.description);
            return false;
        }
        
    } catch (error) {
        console.warn('⚠️ Ошибка проверки Telegram API:', error.message);
        return false;
    }
}

// =================== ЭКСПОРТ ФУНКЦИЙ ===================

if (typeof window !== 'undefined') {
    // Основные функции
    window.sendOrderToBot = sendOrderToBot;
    window.submitOrderFromForm = submitOrderFromForm;
    window.testOrderSubmission = testOrderSubmission;
    
    // Вспомогательные функции
    window.saveOrderToHistory = saveOrderToHistory;
    window.getOrderHistory = getOrderHistory;
    window.clearOrderHistory = clearOrderHistory;
    window.resetOrderForm = resetOrderForm;
    
    // Проверка при загрузке
    window.addEventListener('load', () => {
        setTimeout(() => {
            checkTelegramAPI();
        }, 1000);
    });
}

console.log('🚀 Order Sender Module загружен и готов к работе!');
console.log('👑 Art Stars - лучший сервис покупки звезд!');
