# Почта для Budlab — пошагово

## Шаг 1. Сейчас: бесплатный Gmail (10 минут)

1. Откройте https://accounts.google.com/signup
2. Имя: **Budlab**, фамилию можно оставить пустой.
3. Адрес: `budlab.studio@gmail.com` (если занят: `budlab.web@gmail.com`, `budlab.cb@gmail.com`).
4. Включите двухэтапную проверку: Аккаунт Google → Безопасность → Двухэтапная аутентификация.
5. Настройки Gmail → «Все настройки» → «Подпись»:
   ```
   Chirpid | Budlab
   Weby a webové aplikace · České Budějovice
   budlab.studio@gmail.com
   ```
6. Можно поставить логотип `assets/brand/logo-mark-512.png` как фото профиля.

Этот адрес уже можно писать клиентам из таблицы и указывать на сайте.

## Шаг 2. Позже: info@budlab.cz (когда купите домен)

### 2.1 Купить домен
- https://subreg.cz → поиск `budlab.cz` → ~200–300 Kč/год.

### 2.2 Почта на домене — два варианта

**А) Почта у регистратора (проще всего).** На Subreg/Wedos/Forpsi часто есть недорогой ящик к домену. MX-записи они ставят сами.

**Б) Zoho Mail, бесплатно (до 5 ящиков).**
1. https://www.zoho.com/mail/ → тариф **Forever Free** → указать домен `budlab.cz`.
2. Подтвердить домен: Zoho даст TXT-запись (`zoho-verification=...`) → добавить её в DNS у регистратора.
3. Создать ящик `info@budlab.cz`.
4. В DNS у регистратора добавить MX-записи (точные значения покажет Zoho, для ЕС обычно):

   | Тип | Имя | Значение | Приоритет |
   |---|---|---|---|
   | MX | @ | mx.zoho.eu | 10 |
   | MX | @ | mx2.zoho.eu | 20 |
   | MX | @ | mx3.zoho.eu | 50 |

5. Добавить SPF (чтобы письма не шли в спам):
   `TXT  @  v=spf1 include:zoho.eu ~all`
6. Включить DKIM в Zoho (Admin → Email Authentication → DKIM) и добавить выданную TXT-запись.
7. Подождать от 15 минут до нескольких часов, отправить тестовое письмо на Gmail.

### 2.3 Связать с Gmail
- В Zoho включить пересылку на Gmail, или в Gmail: Настройки → Аккаунты → «Отправлять письма как» → `info@budlab.cz`.
- В `index.html` заменить адрес на `info@budlab.cz`.
