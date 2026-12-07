probe-db = 🗄 Database
probe-api = 🤖 Bot API
probe-fetch = 🌐 External HTTP
probe-error = 💥 Error path
probe-cpu = ⚙️ CPU
probe-summary = 📊 Report

welcome =
    <b>Serverless probe</b>

    This bot measures the Telegram Serverless platform: database, Bot API,
    external HTTP, error path and CPU. Every tap writes its result to the
    database, and <b>Report</b> shows the totals.

    Tap a button:

echo =
    Received: <code>{ $text }</code>
    update_id: <code>{ $updateId }</code>

    /start — probe menu

no-text = (no text)
unknown-probe = Unknown probe
probe-started = Started…
