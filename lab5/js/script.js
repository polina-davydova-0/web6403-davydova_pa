// ЛР5:Динамическая валидация
const form = document.getElementById("order-form");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const submitBtn = document.querySelector(".form__submit");

let nameHint = null;
let emailHint = null;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Функция проверки формы
function validateForm() {
    if (!nameInput || !emailInput) return;

    const isNameValid = nameInput.value.trim().length >= 2;
    const isEmailValid = emailRegex.test(emailInput.value);
    
    if (isNameValid && isEmailValid) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
    } else {
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.6";
    }
}

if (nameInput && emailInput) {
    // Создаем подсказки и присваиваем переменным
    nameHint = document.createElement("div");
    emailHint = document.createElement("div");
    nameHint.style.color = "red";
    emailHint.style.color = "red";
    nameHint.style.fontSize = "12px";
    
    nameInput.parentNode.insertBefore(nameHint, nameInput.nextSibling);
    emailInput.parentNode.insertBefore(emailHint, emailInput.nextSibling);

    nameInput.addEventListener("input", function() {
        if (this.value.trim().length < 2 && this.value.length > 0) {
            nameHint.textContent = "Имя должно быть не короче 2 символов";
        } else {
            nameHint.textContent = "";
        }
        validateForm();
    });

    emailInput.addEventListener("input", function() {
        if (!emailRegex.test(this.value) && this.value.length > 0) {
            emailHint.textContent = "Введите корректный email";
        } else {
            emailHint.textContent = "";
        }
        validateForm();
    });

    validateForm();
}

// ЛР4: Класс OrderForm (ООП)
class OrderForm {
    constructor(name, email, candle, delivery, comment, agree) {
        this.name = name;
        this.email = email;
        this.candle = candle;
        this.delivery = delivery;
        this.comment = comment;
        this.agree = agree;
    }

    print() {
        console.log("НОВЫЙ ЗАКАЗ");
        console.log(`Имя: ${this.name}`);
        console.log(`Email: ${this.email}`);
        console.log(`Свеча: ${this.candle}`);
        console.log(`Доставка: ${this.delivery}`);
        console.log(`Комментарий: ${this.comment || "нет"}`);
        console.log(`Согласие: ${this.agree ? "да" : "нет"}`);
      }
}

// ЛР5:Отправка формы (POST)
if (form) {
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = nameInput.value;
        const email = emailInput.value;
        const candle = document.getElementById("candle").value;
        const delivery = document.querySelector('input[name="delivery"]:checked').value;
        const comment = document.getElementById("comment").value;
        const agree = document.getElementById("agree").checked;

        if (!agree) {
            alert("Поставьте галочку согласия на обработку данных");
            return;
        }

        // Создаем объект
        const order = new OrderForm(name, email, candle, delivery, comment, agree);
        order.print();

        const orderData = { name, email, candle, delivery, comment, date: new Date().toISOString() };

        try {
            // Отправляем запрос (Async/await)
            const response = await fetch('http://127.0.0.1:8000/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) throw new Error('Сервер вернул ошибку');

            alert("Заказ успешно отправлен на сервер!");
            form.reset();
            
            // Очищаем подсказки и блокируем кнопку
            if(nameHint) nameHint.textContent = "";
            if(emailHint) emailHint.textContent = "";
            validateForm();

        } catch (error) {
            console.error("Ошибка отправки:", error);
            alert("Не удалось отправить заказ. Сервер недоступен.");
        }
    });
}

// ЛР5:Асинхронный GET и периодичность
const REVIEWS_URL = 'http://127.0.0.1:8000/reviews';
const REFRESH_INTERVAL = 5 * 60 * 1000; 

async function fetchReviews() {
    const container = document.getElementById("reviews-container");
    if (!container) return;

    try {
        const response = await fetch(REVIEWS_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        
        const reviews = await response.json(); 

        container.innerHTML = '';
        
        if (!reviews || reviews.length === 0) {
            container.innerHTML = '<p>Пока нет отзывов.</p>';
            return;
        }

        reviews.forEach(review => {
            const p = document.createElement("p");
            p.innerHTML = `<strong>${review.author}:</strong> ${review.text}`;
            container.appendChild(p);
        });
    } catch (error) {
        console.error("Ошибка загрузки отзывов:", error);
        container.innerHTML = '<p style="color: red;">Не удалось загрузить отзывы. Проверьте соединение.</p>';
    }
}

fetchReviews();

// Периодическое обновление
setInterval(fetchReviews, REFRESH_INTERVAL);