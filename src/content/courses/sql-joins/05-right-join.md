## The idea

**RIGHT JOIN** keeps **every row of the right table**, plus its matches. Here every order stays; orders without a customer get `NULL` as the name.

ညာဘက် Table က Order အားလုံးကို ထုတ်ပေးပါတယ်။ Customer မရှိတဲ့ Order မှာ နာမည် NULL ဖြစ်ပါတယ်။

## SQL example

```sql
SELECT c.name, o.order_id
FROM customers c
RIGHT JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| NULL | 104 |
| NULL | 105 |
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |

SQLite sorts `NULL` first in ascending order, so the two unmatched orders come first.

SQLite က ascending စီရင် `NULL` ကို အရှေ့ဆုံး ထားလို့ မကိုက်ညီတဲ့ Order ၂ ခု အရင် ပေါ်ပါတယ်။

**Key takeaway:** orphan and NULL-reference orders stay.

**အဓိက အချက်:** Orphan နဲ့ NULL-reference Order တွေ ကျန်တယ်။

> [!TIP]
> A RIGHT JOIN can always be rewritten as a LEFT JOIN by swapping the table order — many teams use LEFT JOIN only, to keep queries easy to read.
>
> Table အစဉ်ကို လဲလိုက်ရင် RIGHT JOIN ကို LEFT JOIN အဖြစ် ပြန်ရေးလို့ ရပါတယ်။

> [!TRY]
> Rewrite the RIGHT JOIN using a LEFT JOIN.
>
> RIGHT JOIN ကို LEFT JOIN နဲ့ ပြန်ရေးပါ။

```sql
SELECT c.name, o.order_id
FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id
ORDER BY o.order_id;
```

| name | order_id |
|---|---|
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |
| NULL | 104 |
| NULL | 105 |

The same 5 rows — only the sort order differs (`ORDER BY o.order_id`).

Row ၅ ကြောင်း အတူတူပါပဲ — အစဉ်ပဲ ကွာပါတယ်။

```quiz
[
  {
    "q": "What does RIGHT JOIN keep here?\nဒီမှာ RIGHT JOIN က ဘာကို ထားသလဲ?",
    "options": ["Every customer", "Every order", "Only matches"],
    "answer": 1,
    "why": "orders is the right table, so all 5 orders stay.\nညာဘက် Table (orders) ရဲ့ Row အားလုံး ပါပါတယ်။"
  },
  {
    "q": "How do you rewrite it as a LEFT JOIN?\nLEFT JOIN နဲ့ ဘယ်လို ပြန်ရေးမလဲ?",
    "options": ["Swap the table order", "Add WHERE c.id IS NULL", "It is impossible"],
    "answer": 0,
    "why": "FROM orders o LEFT JOIN customers c gives the same rows.\nTable အစဉ်ကို လဲပါ။"
  },
  {
    "q": "Why are the NULL names listed first?\nNULL နာမည်တွေ ဘာကြောင့် အရှေ့ဆုံး ပေါ်သလဲ?",
    "options": ["SQLite sorts NULL first in ascending order", "They have the smallest order_id", "RIGHT JOIN always does that"],
    "answer": 0,
    "why": "ORDER BY c.id puts NULL ids first in SQLite.\nSQLite က NULL ကို အရင် စီပါတယ်။"
  }
]
```
