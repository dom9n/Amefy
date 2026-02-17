# Инструкция: деплой Amefy на Render

## Шаг 1. Подготовка проекта

### 1.1. Вынеси сервер в отдельный скрипт
У тебя уже есть `server.js` — его и будем запускать.

### 1.2. Добавь `engines` в package.json
В `package.json` должно быть указание версии Node.js:

```json
"engines": {
  "node": ">=18"
}
```

### 1.3. Настрой порт через переменную окружения
Render передаёт порт в `PORT`. В `server.js` замени:

```js
const PORT = process.env.PORT || 3000;
```

вместо жёстко указанного `3000`.

---

## Шаг 2. Репозиторий на GitHub

1. Зарегистрируйся на [github.com](https://github.com)
2. Создай новый репозиторий (например, `amefy`)
3. В папке проекта выполни в терминале:

```bash
cd c:\Users\0saka\OneDrive\Desktop\register
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/dom9n/Amefy
git push -u origin main
```

Замени `ТВОЙ_ЛОГИН` на свой GitHub username.

---

## Шаг 3. Регистрация на Render

1. Перейди на [render.com](https://render.com)
2. Нажми **Get Started** и зарегистрируйся (удобно через GitHub)
3. Подтверди email, если попросят

---

## Шаг 4. Создание Web Service

1. В панели Render нажми **New +** → **Web Service**
2. Если есть репозиторий — выбери его; если нет — подключи GitHub (при необходимости разреши доступ Render к своим репозиториям)
3. Выбери репозиторий `amefy`

---

## Шаг 5. Настройки сервиса

| Поле | Значение |
|------|----------|
| **Name** | `amefy` (или любое имя) |
| **Region** | Frankfurt (или ближайший к тебе) |
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |
| **Instance Type** | Free (или платный, если нужен) |

Нажми **Advanced** (если есть):

- **Root Directory** — оставь пустым, если проект в корне
- **Environment Variables** — по желанию (сейчас не требуются)

---

## Шаг 6. Деплой

1. Нажми **Create Web Service**
2. Render начнёт билд: установит зависимости и запустит сервер
3. Дождись завершения — в логах будет что-то вроде `Listening on port 10000`
4. Ссылка на сервис появится вверху, например:  
   `https://amefy-xxxx.onrender.com`

---

## Шаг 7. Проверка

1. Открой: `https://твой-сервис.onrender.com/empty.html`
2. Проверь поиск и рекомендованные треки
3. API: `https://твой-сервис.onrender.com/api/search?q=test`

---

## Шаг 8. Обновление проекта

После изменений в коде:

```bash
git add .
git commit -m "Описание изменений"
git push
```

Render автоматически пересоберёт и перезапустит сервис.

---

## Важно

- **Free tier** — сервис может засыпать через ~15 минут неактивности. Первый запрос после простоя может занимать 30–60 секунд.
- **HTTPS** — Render выдаёт SSL-сертификат автоматически.
- Если что-то не работает — смотри логи в панели Render: **Logs**.

---

## Чеклист перед деплоем

- [ ] В `server.js` используется `process.env.PORT || 3000`
- [ ] В `package.json` указан `engines.node`
- [ ] Проект залит на GitHub
- [ ] Render подключён к репозиторию
- [ ] Start Command: `node server.js`
