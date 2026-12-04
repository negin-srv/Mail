# 📬 Mail — Django Webmail Client

A single-page, Gmail-style webmail application built with **Django** and **vanilla JavaScript**.

Mail lets registered users send messages to each other inside the app — no page reloads, no real SMTP/IMAP. Everything happens through a small JSON API: compose, inbox, sent, archive, read/unread, and reply, all from one clean interface.

> This project is an implementation of **Harvard CS50W — Project 3: Mail**.

![Python](https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-3.1+-092E20?logo=django&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-4.4.1-7952B3?logo=bootstrap&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)

---

## ✨ Features

- **🔐 Authentication** — Register, log in, and log out with Django's built-in auth system. Duplicate emails and mismatched passwords are handled with clear error messages.
- **✍️ Compose & Send** — Send an email to one or multiple registered users at once (comma-separated recipients), with subject and body validation.
- **📥 Three Mailboxes**
  - **Inbox** — Messages received and not archived
  - **Sent** — Messages you sent
  - **Archive** — Messages you archived
- **👀 Read / Unread** — Unread emails appear with a white background, read emails in gray. Opening an email automatically marks it as read.
- **🗄️ Archive / Unarchive** — Archive any email from its detail view and restore it later from the Archive mailbox.
- **↩️ Reply** — One click pre-fills the recipient, adds `Re:` to the subject (without duplicating it), and quotes the original message: `On <timestamp> <sender> wrote: ...`
- **⚡ Single-Page Experience** — No full page reloads when switching mailboxes or opening emails. All data is loaded asynchronously with JavaScript `fetch()` calls to the JSON API.
- **🛡️ Ownership Protection** — A user can only view or update their own copy of an email.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Python, Django |
| **Frontend** | HTML, CSS, Vanilla JavaScript, Bootstrap 4.4.1 (CDN) |
| **Database** | SQLite (default Django database) |
| **Templating** | Django Templates |
| **API Style** | JSON API consumed via `fetch()` |

No third-party Python packages, no frontend framework, and no build step required.

---

## 📁 Project Structure

```
Mail/
├── manage.py
├── mail/                          # Main Django app
│   ├── admin.py                   # Registers User & Email in Django Admin
│   ├── apps.py
│   ├── models.py                  # User and Email models
│   ├── urls.py                    # App routes + API endpoints
│   ├── views.py                   # Views and API logic
│   ├── migrations/
│   │   └── 0001_initial.py
│   ├── static/mail/
│   │   ├── inbox.js               # All frontend logic (SPA behavior)
│   │   └── styles.css
│   └── templates/mail/
│       ├── layout.html            # Base template (Bootstrap CDN)
│       ├── inbox.html             # Main single-page interface
│       ├── login.html
│       └── register.html
└── project3/                      # Django project settings
    ├── settings.py
    ├── urls.py
    ├── asgi.py
    └── wsgi.py
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- pip
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/negin-srv/Mail.git
cd Mail
```

**2. Create and activate a virtual environment**

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

**3. Install Django**

```bash
pip install Django
```

> 💡 Tip: After installing, freeze your environment for reproducibility:
> ```bash
> pip freeze > requirements.txt
> ```

**4. Apply migrations**

```bash
python manage.py migrate
```

**5. (Optional) Create a superuser for the Admin panel**

```bash
python manage.py createsuperuser
```

**6. Run the development server**

```bash
python manage.py runserver
```

**7. Open the app**

Visit [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

---

## 💡 Usage

1. **Register** a new account with your email and password.
2. Register a **second account** (in another browser / private window) — emails can only be sent to registered users of the app.
3. Click **Compose**, enter recipients (e.g. `user@example.com, other@example.com`), subject, and body, then send.
4. Check the recipient's **Inbox**, open the email to read it, then **Reply** or **Archive** it.
5. Find your sent copy under **Sent**, and archived messages under **Archived**.

Admin panel: [http://127.0.0.1:8000/admin](http://127.0.0.1:8000/admin)

---

## 🔌 API Reference

All API endpoints require authentication (`@login_required`).

### Send an Email

```http
POST /emails
Content-Type: application/json

{
  "recipients": "user@example.com, other@example.com",
  "subject": "Hello!",
  "body": "This is my first email."
}
```

| Status | Response |
|--------|----------|
| `201` | `{"message": "Email sent successfully."}` |
| `400` | `{"error": "At least one recipient required."}` |
| `400` | `{"error": "User with email ... does not exist."}` |

### Get a Mailbox

```http
GET /emails/<mailbox>
```

Where `<mailbox>` is one of: `inbox` | `sent` | `archive`

Returns a JSON array of emails, newest first. Invalid mailbox returns `400 {"error": "Invalid mailbox."}`.

### Get a Single Email

```http
GET /emails/<email_id>
```

```json
{
  "id": 1,
  "sender": "alice@example.com",
  "recipients": ["bob@example.com"],
  "subject": "Hello!",
  "body": "This is my first email.",
  "timestamp": "Dec 04 2026, 04:15 PM",
  "read": false,
  "archived": false
}
```

Unknown IDs return `404 {"error": "Email not found."}`.

### Update an Email (Read / Archive)

```http
PUT /emails/<email_id>
Content-Type: application/json

{ "read": true }
{ "archived": true }
{ "archived": false }
```

---

## 🗃️ Data Models

### `User`
Extends Django's `AbstractUser`. The email address is used as the username for authentication.

### `Email`

| Field | Type | Description |
|-------|------|-------------|
| `user` | `ForeignKey(User)` | Owner of this copy of the email |
| `sender` | `ForeignKey(User)` | User who sent the email |
| `recipients` | `ManyToManyField(User)` | All recipients |
| `subject` | `CharField(max_length=255)` | Email subject |
| `body` | `TextField` | Email body (can be blank) |
| `timestamp` | `DateTimeField(auto_now_add=True)` | When the email was sent |
| `read` | `BooleanField(default=False)` | Whether the owner has read it |
| `archived` | `BooleanField(default=False)` | Whether the owner archived it |

> **Design note:** When an email is sent, a separate `Email` row is created for the sender and for each recipient. This allows every user to independently mark their own copy as read or archived, without affecting anyone else.

---

## ⚙️ Configuration & Security Notes

This project is configured for **local development only**:

- `DEBUG = True` in `project3/settings.py`
- `SECRET_KEY` is hardcoded in `settings.py`
- `ALLOWED_HOSTS = []`

Before deploying anywhere public, you should:

1. Move `SECRET_KEY` to an environment variable and rotate it
2. Set `DEBUG = False`
3. Configure `ALLOWED_HOSTS`
4. Review the API views — they are currently marked `@csrf_exempt` for simplicity in this learning project

---

## 🚧 Limitations & Roadmap

- [ ] No real email delivery (no SMTP / IMAP) — messages stay inside the app
- [ ] Add `requirements.txt` and pin the Django version
- [ ] Add automated tests (`mail/tests.py` is currently an empty stub)
- [ ] Add search and filtering
- [ ] Add pagination for large mailboxes
- [ ] Support attachments
- [ ] Add a LICENSE file

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 🙏 Acknowledgements

- [CS50's Web Programming with Python and JavaScript](https://cs50.harvard.edu/web/) — Harvard University
- [Django Documentation](https://docs.djangoproject.com/)
- [Bootstrap](https://getbootstrap.com/)

---

## 👩‍💻 Author

**Negin**
GitHub: [@negin-srv](https://github.com/negin-srv)
