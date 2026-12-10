## The idea

Sometimes you only need to know **whether** related rows exist:

- **Semi-join** — `EXISTS`: customers **with** at least one order.
- **Anti-join** — `NOT EXISTS`: customers **without** any order.

Order ရှိသူကို EXISTS နဲ့ ရှာနိုင်ပြီး Order မရှိသူကို NOT EXISTS နဲ့ ရှာနိုင်ပါတယ်။

## SQL example

```sql
SELECT c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o
                  WHERE o.customer_id = c.id)
ORDER BY c.id;
```

| name |
|---|
| Cara |

`EXISTS` returns each qualifying outer row **once**, no matter how many matches it has — Ana has two orders but would appear only once.

`EXISTS` က match ဘယ်နှခု ရှိရှိ outer Row ကို **တစ်ကြိမ်ပဲ** ပြန်ပေးပါတယ် — Ana မှာ order ၂ ခု ရှိပေမဲ့ တစ်ကြိမ်ပဲ ပေါ်ပါတယ်။

**Key takeaway:** `NOT EXISTS` is safe with `NULL` in the inner key.

**အဓိက အချက်:** Inner key မှာ `NULL` ပါလည်း `NOT EXISTS` က လုံခြုံတယ်။

> [!MISTAKE] The NOT IN trap
> `NOT IN` looks similar but breaks when the list contains a `NULL`. Order 105 has `customer_id = NULL`, so this returns **no rows at all** — not even Cara:
>
> ```sql
> SELECT c.name FROM customers c
> WHERE c.id NOT IN (SELECT customer_id FROM orders);
> -- 0 rows
> ```
>
> List ထဲမှာ `NULL` ပါရင် `NOT IN` က Row တစ်ကြောင်းမှ မပြန်ပေးပါ (Cara တောင် မပါ)။ `NOT EXISTS` ကို သုံးပါ။

> [!TRY]
> Return the customers with at least one order.
>
> Order အနည်းဆုံး တစ်ခု ရှိတဲ့ Customer တွေကို ရှာပါ။

```sql
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

| name |
|---|
| Ana |
| Ben |

```quiz
[
  {
    "q": "Which finds customers WITHOUT orders?\nOrder မရှိတဲ့ Customer ကို ဘာနဲ့ ရှာမလဲ?",
    "options": ["EXISTS", "NOT EXISTS", "CROSS JOIN"],
    "answer": 1,
    "why": "NOT EXISTS keeps rows that have no related row (anti-join).\nNOT EXISTS က anti-join ပါ။"
  },
  {
    "q": "How many times does Ana appear with EXISTS?\nEXISTS မှာ Ana ဘယ်နှခါ ပေါ်မလဲ?",
    "options": ["Once", "Twice", "Zero"],
    "answer": 0,
    "why": "EXISTS returns each outer row once regardless of match count.\nတစ်ကြိမ်ပဲ ပေါ်ပါတယ်။"
  },
  {
    "q": "Why does NOT IN return 0 rows here?\nဒီမှာ NOT IN က ဘာကြောင့် 0 ကြောင်း ပြန်သလဲ?",
    "options": ["The orders table is empty", "The subquery list contains a NULL", "Cara has an order"],
    "answer": 1,
    "why": "Comparing with NULL is UNKNOWN, so NOT IN never becomes true.\nNULL ပါလို့ အမြဲ UNKNOWN ဖြစ်ပါတယ်။"
  }
]
```
