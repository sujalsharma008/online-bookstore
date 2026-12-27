<div align="center">

# 📚 Online Bookstore

**A backend that sells books without overselling them.**

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![Tests](https://img.shields.io/badge/tests-48%20requests%20%7C%2050%20checks-brightgreen)

BDF Group Project · LG6 · Brief 41

[The three promises](#-the-three-promises) · [Run it](#-run-it) · [API](#-api) · [Tests](#-tests) · [Team](#-team)

</div>

---

## 🤝 The three promises

| Promise | In plain words | If someone breaks it |
| :--- | :--- | :---: |
| 🔐 **Access** | Only the admin adds books | `403` |
| 📦 **Data** | You cannot order more copies than we have | `400` |
| 🚚 **Limit** | Once shipped, an order cannot be cancelled | `400` |

## 🗺️ Life of an order

```mermaid
stateDiagram-v2
    [*] --> pending : order placed, stock goes down
    pending --> shipped : admin ships
    shipped --> delivered : admin delivers
    pending --> cancelled : cancelled, stock comes back
    delivered --> [*]
    cancelled --> [*]
```

## 🔄 Life of a request

```mermaid
flowchart LR
    A[Client] --> B[Route]
    B --> C{Token valid?}
    C -- no --> X[401 or 403]
    C -- yes --> D{Role allowed?}
    D -- no --> Y[403]
    D -- yes --> E[Controller]
    E --> F[(MongoDB)]
```

The role step applies only to admin routes. Register and login need no token.

## ⚡ Run it

You need Node.js and MongoDB running on your computer.

```bash
git clone https://github.com/sujalsharma008/online-bookstore.git
cd online-bookstore
npm install
```

Copy `.env.example` to `.env`, set your own secrets, then start:

```bash
npm run dev
```

| Variable | Used for |
| :--- | :--- |
| `PORT` | Server port (3000) |
| `MONGO_URI` | Database address |
| `JWT_SECRET` | Signing login tokens |
| `ADMIN_KEY` | Needed to register an admin |

## 🔌 API

Send the token as `Authorization: Bearer <token>`.

<details>
<summary><b>Accounts</b></summary>

| Method | Path | Who |
| :--- | :--- | :--- |
| POST | `/api/auth/register` | Anyone |
| POST | `/api/auth/login` | Anyone |

</details>

<details>
<summary><b>Books</b></summary>

| Method | Path | Who |
| :--- | :--- | :--- |
| GET | `/api/books` · `/api/books/:id` | Logged in |
| POST | `/api/books` | Admin |
| PUT · DELETE | `/api/books/:id` | Admin |

</details>

<details>
<summary><b>Orders</b></summary>

| Method | Path | Who |
| :--- | :--- | :--- |
| POST · GET | `/api/orders` | Logged in |
| GET | `/api/orders/:id` | Owner or admin |
| PATCH | `/api/orders/:id/cancel` | Owner or admin |
| PATCH | `/api/orders/:id/status` | Admin |

</details>

### Try it

```json
POST /api/orders
{ "bookId": "PASTE_A_BOOK_ID", "quantity": 2 }
```

## 🧪 Tests

With the server running:

```bash
npx newman@6.2.1 run postman/bookstore.postman_collection.json
```

The collection's `adminKey` variable must match `ADMIN_KEY` in your `.env`. It can also be imported into Postman and run there.

## 👥 Team

| | Member | Built |
| :---: | :--- | :--- |
| 1️⃣ | **S. Amrutha** | Server, database, user model, registration |
| 2️⃣ | **Tatipally Nithika** | Login and token |
| 3️⃣ | **Ronda Teja Sree** | Auth middleware, Access rule |
| 4️⃣ | **Sujal Sharma** | Books and orders CRUD, Limit rule |
| 5️⃣ | **Vinit Kumar Nayak** | Validation, errors, tests, README, Data rule |

Guided by **Mr. Joel Prashanth. D**, Assistant Professor

## 🔭 Next steps

- Use database transactions for orders
- Allow several books in one order
- Add search, pagination and a web page
