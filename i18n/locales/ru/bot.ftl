probe-db = 🗄 База
probe-api = 🤖 Bot API
probe-fetch = 🌐 Внешний HTTP
probe-error = 💥 Путь ошибки
probe-cpu = ⚙️ Процессор
probe-summary = 📊 Отчёт

welcome =
    <b>Serverless-зонд</b>

    Этот бот измеряет платформу Telegram Serverless: базу, Bot API,
    внешний HTTP, путь ошибки и процессор. Каждое нажатие записывает
    результат в базу, а <b>Отчёт</b> показывает сводку.

    Нажмите кнопку:

echo =
    Получено: <code>{ $text }</code>
    update_id: <code>{ $updateId }</code>

    /start — меню зондов

no-text = (нет текста)
unknown-probe = Неизвестный зонд
probe-started = Запущено…
