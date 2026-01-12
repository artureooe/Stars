// Глобальные переменные
let currentProduct = 'stars';
let currentPremium = 3;
let currentPayment = 'crypto_bot';
let screenshot = null;

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Art Stars запущен!');
    
    // Настройка темы
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    // Настройка кнопки темы
    document.getElementById('themeBtn').addEventListener('click', toggleTheme);
    
    // Настройка калькулятора
    setupCalculator();
    
    // Настройка загрузки файла
    setupFileUpload();
    
    // Настройка валидации
    setupValidation();
    
    // Начальная анимация
    animatePageLoad();
    
    // Обновить кнопку отправки
    updateSubmitButton();
    
    // Подготовка звука (если пользователь разрешил)
    prepareSuccessSound();
});

// Анимация загрузки страницы
function animatePageLoad() {
    const elements = document.querySelectorAll('.product-card, .feature, .step');
    elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 100 + index * 100);
    });
}

// Подготовка звука успеха
function prepareSuccessSound() {
    const successSound = document.getElementById('successSound');
    if (successSound) {
        successSound.volume = 0.3;
    }
}

// Воспроизведение звука успеха
function playSuccessSound() {
    try {
        const successSound = document.getElementById('successSound');
        if (successSound) {
            successSound.currentTime = 0;
            successSound.play().catch(e => {
                console.log('Звук не воспроизведён (пользователь не взаимодействовал с сайтом)');
            });
        }
    } catch (error) {
        console.log('Ошибка воспроизведения звука:', error);
    }
}

// Тема
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Анимация переключения
    document.documentElement.style.transition = 'background 0.3s ease, color 0.3s ease';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    // Анимация кнопки
    const btn = document.getElementById('themeBtn');
    btn.style.transform = 'rotate(180deg) scale(1.2)';
    setTimeout(() => {
        btn.style.transform = '';
    }, 300);
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#themeBtn i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// Выбор товара
function selectProduct(product) {
    currentProduct = product;
    
    // Анимация выбора
    document.querySelectorAll('.product-card').forEach(card => {
        card.classList.remove('active');
        card.style.transform = 'scale(1)';
    });
    
    const selectedCard = event.currentTarget;
    selectedCard.classList.add('active');
    
    // Плавная анимация
    selectedCard.style.transform = 'scale(1.05)';
    setTimeout(() => {
        selectedCard.style.transform = '';
    }, 200);
    
    // Показать/скрыть выбор премиума
    const premiumSelector = document.getElementById('premiumSelector');
    const quantityInput = document.getElementById('quantity');
    const quantitySlider = document.getElementById('quantitySlider');
    
    if (product === 'premium') {
        premiumSelector.style.display = 'grid';
        premiumSelector.style.opacity = '0';
        premiumSelector.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            premiumSelector.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            premiumSelector.style.opacity = '1';
            premiumSelector.style.transform = 'translateY(0)';
        }, 10);
        
        quantityInput.disabled = true;
        quantitySlider.disabled = true;
        updateCalculator();
    } else {
        if (premiumSelector.style.display === 'grid') {
            premiumSelector.style.opacity = '0';
            premiumSelector.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                premiumSelector.style.display = 'none';
            }, 300);
        } else {
            premiumSelector.style.display = 'none';
        }
        
        quantityInput.disabled = false;
        quantitySlider.disabled = false;
        
        // Обновить метку и ограничения
        let label = 'Количество:';
        let min = 100;
        let max = 25000;
        let step = 100;
        let value = 1000;
        
        if (product === 'stars') {
            label = 'Количество звёзд:';
            min = 100;
            max = 25000;
            step = 100;
            value = 1000;
        } else if (product === 'ton') {
            label = 'Количество TON:';
            min = 2;
            max = 165;
            step = 1;
            value = 5;
        }
        
        // Анимация изменения
        const labelElement = document.getElementById('quantityLabel');
        labelElement.style.opacity = '0.5';
        labelElement.style.transform = 'translateX(-10px)';
        
        setTimeout(() => {
            labelElement.textContent = label;
            labelElement.style.opacity = '1';
            labelElement.style.transform = 'translateX(0)';
            
            quantityInput.min = min;
            quantityInput.max = max;
            quantityInput.step = step;
            quantityInput.value = value;
            quantitySlider.min = min;
            quantitySlider.max = max;
            quantitySlider.step = step;
            quantitySlider.value = value;
            
            updateCalculator();
        }, 200);
    }
}

// Выбор премиума
function selectPremium(months) {
    currentPremium = months;
    
    // Анимация выбора
    document.querySelectorAll('.premium-option').forEach(option => {
        option.classList.remove('active');
        option.style.transform = 'scale(1)';
    });
    
    const selectedOption = event.currentTarget;
    selectedOption.classList.add('active');
    selectedOption.style.transform = 'scale(1.05)';
    
    setTimeout(() => {
        selectedOption.style.transform = '';
    }, 200);
    
    updateCalculator();
}

// Настройка калькулятора
function setupCalculator() {
    const quantityInput = document.getElementById('quantity');
    const slider = document.getElementById('quantitySlider');
    
    quantityInput.addEventListener('input', function() {
        let value = parseInt(this.value) || 0;
        
        if (currentProduct === 'stars') {
            value = Math.max(100, Math.min(25000, value));
        } else if (currentProduct === 'ton') {
            value = Math.max(2, Math.min(165, value));
        }
        
        this.value = value;
        slider.value = value;
        updateCalculator();
        
        // Анимация изменения
        this.style.boxShadow = '0 0 0 3px rgba(0, 122, 255, 0.3)';
        setTimeout(() => {
            this.style.boxShadow = '';
        }, 300);
    });
    
    slider.addEventListener('input', function() {
        quantityInput.value = this.value;
        updateCalculator();
        
        // Анимация ползунка
        const thumb = this;
        thumb.style.boxShadow = '0 0 0 3px rgba(0, 122, 255, 0.2)';
        setTimeout(() => {
            thumb.style.boxShadow = '';
        }, 300);
    });
}

// Обновление калькулятора
function updateCalculator() {
    const quantity = parseInt(document.getElementById('quantity').value) || 0;
    let total = 0;
    let rateText = '';
    let currency = '₽';
    
    switch(currentProduct) {
        case 'stars':
            const starRate = 1.45;
            total = quantity * starRate;
            rateText = `${starRate}₽ / шт`;
            currency = '₽';
            break;
            
        case 'premium':
            const premiumPrices = {3: 15, 6: 19, 12: 28};
            total = premiumPrices[currentPremium];
            rateText = `${currentPremium} месяцев`;
            currency = 'USDT';
            break;
            
        case 'ton':
            const tonRate = 149;
            total = quantity * tonRate;
            rateText = `${tonRate}₽ / TON`;
            currency = '₽';
            break;
    }
    
    // Форматируем сумму
    let formattedTotal;
    if (currentProduct === 'premium') {
        formattedTotal = `${total} ${currency}`;
    } else {
        formattedTotal = `${total.toLocaleString('ru-RU')} ${currency}`;
    }
    
    // Анимация изменения
    const totalElement = document.getElementById('totalAmount');
    const rateElement = document.getElementById('rateText');
    
    totalElement.style.opacity = '0.5';
    totalElement.style.transform = 'translateY(-10px)';
    rateElement.style.opacity = '0.5';
    rateElement.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
        totalElement.textContent = formattedTotal;
        rateElement.textContent = rateText;
        
        totalElement.style.opacity = '1';
        totalElement.style.transform = 'translateY(0)';
        rateElement.style.opacity = '1';
        rateElement.style.transform = 'translateY(0)';
    }, 150);
}

// Выбор способа оплаты
function selectPayment(method) {
    currentPayment = method;
    
    // Анимация выбора
    document.querySelectorAll('.payment-method').forEach(payment => {
        payment.classList.remove('active');
        payment.style.transform = 'scale(1)';
    });
    
    const selectedPayment = event.currentTarget;
    selectedPayment.classList.add('active');
    selectedPayment.style.transform = 'scale(1.05)';
    
    setTimeout(() => {
        selectedPayment.style.transform = '';
    }, 200);
    
    // Показать соответствующие детали
    const cryptoBotInfo = document.getElementById('cryptoBotInfo');
    const bep20Info = document.getElementById('bep20Info');
    
    // Анимация переключения
    if (method === 'crypto_bot') {
        bep20Info.style.opacity = '0';
        bep20Info.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            bep20Info.style.display = 'none';
            cryptoBotInfo.style.display = 'block';
            cryptoBotInfo.style.opacity = '0';
            cryptoBotInfo.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                cryptoBotInfo.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                cryptoBotInfo.style.opacity = '1';
                cryptoBotInfo.style.transform = 'translateY(0)';
            }, 10);
        }, 300);
    } else {
        cryptoBotInfo.style.opacity = '0';
        cryptoBotInfo.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            cryptoBotInfo.style.display = 'none';
            bep20Info.style.display = 'block';
            bep20Info.style.opacity = '0';
            bep20Info.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                bep20Info.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                bep20Info.style.opacity = '1';
                bep20Info.style.transform = 'translateY(0)';
            }, 10);
        }, 300);
    }
}

// Открыть Crypto Bot
function openCryptoBot() {
    let url = '';
    
    switch(currentProduct) {
        case 'stars':
            url = 'http://t.me/send?start=IVokAO7ctuXg';
            break;
        case 'premium':
            switch(currentPremium) {
                case 3: url = 'http://t.me/send?start=IV5IHNwgpM4N'; break;
                case 6: url = 'http://t.me/send?start=IVeOFirLP2TH'; break;
                case 12: url = 'http://t.me/send?start=IVnDUj6uGHGb'; break;
            }
            break;
        case 'ton':
            url = 'http://t.me/send?start=IVSio1teZ6JJ';
            break;
    }
    
    if (url) {
        // Анимация кнопки
        const btn = event.currentTarget;
        const originalTransform = btn.style.transform;
        btn.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            btn.style.transform = originalTransform;
            window.open(url, '_blank');
        }, 150);
    }
}

// Копировать кошелёк
function copyWallet() {
    const wallet = '0x798236f6980A595FE823b595d71816Dc713fAFdE';
    const btn = event.currentTarget;
    
    // Анимация кнопки
    const originalHTML = btn.innerHTML;
    const originalBackground = btn.style.background;
    
    navigator.clipboard.writeText(wallet).then(() => {
        btn.innerHTML = '<i class="fas fa-check"></i>';
        btn.style.background = '#34C759';
        btn.style.transform = 'scale(1.2)';
        
        // Показать уведомление
        showNotification('Кошелёк скопирован!', 'success');
        
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = originalBackground;
            btn.style.transform = '';
        }, 2000);
    }).catch(err => {
        console.error('Ошибка копирования:', err);
        showNotification('Скопируйте вручную: ' + wallet, 'error');
    });
}

// Показать уведомление
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#34C759' : '#FF3B30'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'fadeIn 0.3s ease-out reverse';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Загрузка файла
function setupFileUpload() {
    const input = document.getElementById('screenshotInput');
    const uploadArea = document.getElementById('uploadArea');
    
    uploadArea.addEventListener('click', () => {
        input.click();
    });
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.transform = 'scale(1.02)';
        uploadArea.style.borderColor = 'var(--accent)';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.transform = '';
        uploadArea.style.borderColor = '';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.transform = '';
        uploadArea.style.borderColor = '';
        
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });
    
    input.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    });
}

function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        showNotification('Пожалуйста, выберите изображение (JPG, PNG, etc.)', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Файл слишком большой. Максимальный размер: 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        screenshot = e.target.result;
        
        const preview = document.getElementById('imagePreview');
        const previewContainer = document.getElementById('previewContainer');
        const uploadArea = document.getElementById('uploadArea');
        
        preview.src = screenshot;
        
        // Анимация появления
        uploadArea.style.opacity = '0';
        uploadArea.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
            uploadArea.style.display = 'none';
            previewContainer.style.display = 'block';
            previewContainer.style.opacity = '0';
            previewContainer.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                previewContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                previewContainer.style.opacity = '1';
                previewContainer.style.transform = 'translateY(0)';
            }, 10);
        }, 300);
        
        updateSubmitButton();
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    screenshot = null;
    const input = document.getElementById('screenshotInput');
    const previewContainer = document.getElementById('previewContainer');
    const uploadArea = document.getElementById('uploadArea');
    
    input.value = '';
    
    // Анимация скрытия
    previewContainer.style.opacity = '0';
    previewContainer.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        previewContainer.style.display = 'none';
        uploadArea.style.display = 'block';
        uploadArea.style.opacity = '0';
        uploadArea.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            uploadArea.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            uploadArea.style.opacity = '1';
            uploadArea.style.transform = 'translateY(0)';
        }, 10);
    }, 300);
    
    updateSubmitButton();
}

// Настройка валидации
function setupValidation() {
    const usernameInput = document.getElementById('username');
    
    usernameInput.addEventListener('input', function() {
        let value = this.value.trim();
        
        // Убираем @ в начале
        if (value.startsWith('@')) {
            value = value.substring(1);
            this.value = value;
        }
        
        // Убираем пробелы
        value = value.replace(/\s+/g, '');
        
        if (this.value !== value) {
            this.value = value;
            
            // Анимация очистки
            this.style.boxShadow = '0 0 0 3px rgba(0, 122, 255, 0.3)';
            setTimeout(() => {
                this.style.boxShadow = '';
            }, 300);
        }
        
        updateSubmitButton();
    });
    
    usernameInput.addEventListener('focus', function() {
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0 4px 12px rgba(0, 122, 255, 0.1)';
    });
    
    usernameInput.addEventListener('blur', function() {
        this.style.transform = '';
        this.style.boxShadow = '';
    });
}

// Обновление кнопки отправки
function updateSubmitButton() {
    const username = document.getElementById('username').value.trim();
    const submitBtn = document.getElementById('submitBtn');
    
    const isReady = username && 
                    username.length >= 3 &&
                    currentPayment && 
                    screenshot;
    
    submitBtn.disabled = !isReady;
    
    // Анимация активации
    if (isReady) {
        submitBtn.classList.add('ready');
        submitBtn.style.animation = 'pulse 2s infinite';
    } else {
        submitBtn.classList.remove('ready');
        submitBtn.style.animation = '';
    }
}

// Вспомогательные функции для заказа
function getProductName() {
    switch(currentProduct) {
        case 'stars': return 'Звезды';
        case 'premium': return `Premium ${currentPremium} мес`;
        case 'ton': return 'TON';
        default: return 'Товар';
    }
}

function calculateTotal() {
    const quantity = parseInt(document.getElementById('quantity').value) || 0;
    
    switch(currentProduct) {
        case 'stars':
            return quantity * 1.45;
        case 'premium':
            const prices = {3: 15, 6: 19, 12: 28};
            return prices[currentPremium];
        case 'ton':
            return quantity * 149;
        default:
            return 0;
    }
}

function getCurrency() {
    if (currentProduct === 'premium') return 'USDT';
    return 'RUB';
}

// Отправка заказа
async function submitOrder() {
    const quantity = parseInt(document.getElementById('quantity').value) || 0;
    const username = document.getElementById('username').value.trim();
    
    // Проверка данных
    if (!username || username.length < 3) {
        showNotification('❌ Введите правильный username (минимум 3 символа)', 'error');
        return;
    }
    
    if (!currentPayment) {
        showNotification('❌ Выберите способ оплаты', 'error');
        return;
    }
    
    if (!screenshot) {
        showNotification('❌ Загрузите скриншот оплаты', 'error');
        return;
    }
    
    // Создаем объект заказа
    const orderData = {
        product: getProductName(),
        quantity: currentProduct === 'premium' ? currentPremium : quantity,
        total: calculateTotal(),
        currency: getCurrency(),
        username: username,
        payment_method: currentPayment,
        payment_name: currentPayment === 'crypto_bot' ? 'Crypto Bot' : 'BEP20',
        screenshot: screenshot,
        timestamp: new Date().toLocaleString('ru-RU')
    };
    
    console.log('📤 Отправка заказа:', orderData);
    
    // Анимация отправки
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Отправляем заказ через новый модуль
    try {
        if (typeof window.submitOrderFromForm === 'function') {
            const result = await window.submitOrderFromForm(orderData);
            
            if (result && result.success) {
                playSuccessSound();
                showSuccess();
                
                // Сброс через 3 секунды
                setTimeout(() => {
                    resetOrderForm();
                    submitBtn.innerHTML = originalText;
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                }, 3000);
            } else {
                throw new Error(result?.message || 'Ошибка отправки');
            }
        } else {
            throw new Error('Модуль отправки не загружен');
        }
    } catch (error) {
        console.error('❌ Ошибка отправки:', error);
        submitBtn.innerHTML = originalText;
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        
        showNotification('❌ Ошибка отправки. Напиши @N3_ART напрямую.', 'error');
    }
}

// Показываем успех
function showSuccess() {
    document.getElementById('successModal').style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('successModal');
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
        modal.style.display = 'none';
        modal.style.opacity = '1';
        modal.style.transform = '';
    }, 300);
      }
