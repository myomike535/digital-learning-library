## The idea

A JOIN combines **related facts** without copying data. Customer names live in one table, orders in another — a JOIN connects them through a **relationship** (matching keys), not through their position in the table.

Customer နာမည်နဲ့ Order အချက်အလက်တွေကို Table တစ်ခုတည်းမှာ ထပ်ခါထပ်ခါ မသိမ်းဘဲ ဆက်စပ်ပြီး ဖတ်နိုင်ပါတယ်။ JOIN က Row တွေကို နေရာအစဉ်နဲ့ မဟုတ်ဘဲ relationship (Key တူခြင်း) နဲ့ ချိတ်ပါတယ်။

## Set up the practice database

This course runs on **SQLite 3.39 or newer** (needed for RIGHT and FULL joins) — for example the `sqlite3` command-line tool or DB Browser for SQLite. Run this script once in a new, empty database:

ဒီ course ကို **SQLite 3.39 နဲ့ အထက်** မှာ run ပါ (RIGHT / FULL JOIN အတွက် လိုပါတယ်)။ Database အသစ်မှာ ဒီ script ကို တစ်ကြိမ် run ပါ:

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER NOT NULL);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
CREATE TABLE items (order_id INTEGER NOT NULL, product_id INTEGER NOT NULL, qty INTEGER NOT NULL);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, manager_id INTEGER);

INSERT INTO customers VALUES (1, 'Ana'), (2, 'Ben'), (3, 'Cara');
INSERT INTO orders VALUES (101, 1, 120), (102, 1, 80), (103, 2, 50), (104, 9, 70), (105, NULL, 30);
INSERT INTO products VALUES (1, 'Book', 10), (2, 'Pen', 2), (3, 'Bag', 25);
INSERT INTO items VALUES (101, 1, 3), (102, 1, 2), (103, 3, 1);
INSERT INTO employees VALUES (1, 'Priya', NULL), (2, 'Tom', 1), (3, 'Zoe', 1), (4, 'Sam', 2);
```

> [!NOTE] About the sample data
> The handbook shows the customers, order links, items and employees, but not every order amount or product price. The amounts (120, 80, 50, 70, 30) and prices (10, 2, 25) above are **example values chosen for this course** so that every query reproduces the results printed in the handbook.
>
> Handbook ထဲမှာ order amount နဲ့ product price အားလုံး မပါလို့ အပေါ်က တန်ဖိုးတွေကို handbook ရလဒ်တွေ အတိုင်း ထွက်အောင် ဒီ course အတွက် ရွေးထားတဲ့ **ဥပမာ တန်ဖိုး** တွေ ဖြစ်ပါတယ်။

The data on purpose includes two problem orders: **104** points to customer 9, who doesn't exist (an *orphan*), and **105** has no customer at all (`NULL`).

Order **104** က မရှိတဲ့ customer 9 ကို ညွှန်းထားပြီး (orphan) **105** မှာ customer မရှိပါ (`NULL`)။ JOIN တွေရဲ့ ကွာခြားချက်ကို မြင်ရအောင် ရည်ရွယ်ချက်ရှိရှိ ထည့်ထားတာပါ။

| CUSTOMERS | ORDERS (order → customer) |
|---|---|
| Ana · 1 | 101 → 1, 102 → 1 |
| Ben · 2 | 103 → 2 |
| Cara · 3 | — no orders |
| — | 104 → 9 (orphan), 105 → NULL |

## SQL example

```sql
SELECT c.name, o.order_id
FROM customers c
JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |

**Key takeaway:** a customer can have many orders — Ana appears twice.

**အဓိက အချက်:** Customer တစ်ယောက်မှာ Order အများကြီး ရှိနိုင်တယ် — Ana နှစ်ခါ ပေါ်တာ အဲ့ဒါကြောင့်ပါ။

> [!TRY]
> Find the customer names for all matched orders. Solution: the query above — **3 rows**.
>
> ကိုက်ညီတဲ့ Order အားလုံးအတွက် Customer နာမည်ကို ရှာပါ။

```quiz
[
  {
    "q": "How does a JOIN connect rows?\nJOIN က Row တွေကို ဘယ်လို ချိတ်သလဲ?",
    "options": ["By their position in the table", "By a relationship — matching keys", "Alphabetically"],
    "answer": 1,
    "why": "JOIN matches rows using the ON condition (keys), not their order.\nKey တူခြင်းနဲ့ ချိတ်ပါတယ်။"
  },
  {
    "q": "Why does Ana appear twice?\nAna ဘာကြောင့် နှစ်ခါ ပေါ်သလဲ?",
    "options": ["Duplicate data error", "She has two orders (101 and 102)", "JOIN always repeats the first row"],
    "answer": 1,
    "why": "One customer → many orders; each match is one output row.\nOrder ၂ ခု ရှိလို့ ၂ ကြောင်း ထွက်ပါတယ်။"
  },
  {
    "q": "Which order is an orphan?\nဘယ် Order က orphan လဲ?",
    "options": ["101", "104 — customer 9 does not exist", "103"],
    "answer": 1,
    "why": "Order 104 references a customer that is not in the customers table.\nမရှိတဲ့ customer 9 ကို ညွှန်းထားပါတယ်။"
  }
]
```
