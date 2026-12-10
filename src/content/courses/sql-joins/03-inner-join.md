## The idea

**INNER JOIN** keeps **matching pairs only** — rows where the key is equal on both sides. Customers without orders and orders without a valid customer are left out.

နှစ်ဖက်မှာ Key တူတဲ့ Row တွေကိုသာ ထုတ်ပေးပါတယ်။ Order မရှိတဲ့ Customer မပါဝင်ပါဘူး။

## SQL example

```sql
SELECT c.name, o.order_id
FROM customers c
INNER JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |

Ana appears twice because she has two matching orders. Cara (no orders), 104 (orphan) and 105 (NULL) are discarded. `INNER JOIN` and plain `JOIN` mean the same thing.

Ana မှာ ကိုက်ညီတဲ့ Order ၂ ခု ရှိလို့ နှစ်ခါ ပေါ်ပါတယ်။ Cara၊ 104 နဲ့ 105 မပါပါဘူး။ `INNER JOIN` နဲ့ `JOIN` က အဓိပ္ပာယ် အတူတူပါ။

**Key takeaway:** unmatched rows are discarded.

**အဓိက အချက်:** ကိုက်ညီမှု မရှိတဲ့ Row တွေ ပယ်ခံရတယ်။

> [!TRY]
> Return matching customer names and order amounts.
>
> ကိုက်ညီတဲ့ Customer နာမည်နဲ့ Order amount ကို ထုတ်ပါ။

```sql
SELECT c.name, o.amount
FROM customers c JOIN orders o ON c.id = o.customer_id;
```

| name | amount |
|---|---|
| Ana | 120 |
| Ana | 80 |
| Ben | 50 |

```quiz
[
  {
    "q": "What does INNER JOIN keep?\nINNER JOIN က ဘာကို ထားသလဲ?",
    "options": ["All left rows", "Only matching pairs", "All rows from both tables"],
    "answer": 1,
    "why": "Only rows whose keys match on both sides.\nKey တူတဲ့ Row တွေကိုပဲ ထားပါတယ်။"
  },
  {
    "q": "Is Cara in the INNER JOIN result?\nINNER JOIN ရလဒ်မှာ Cara ပါသလား?",
    "options": ["Yes, with NULL", "No — she has no orders"],
    "answer": 1,
    "why": "Cara has no matching order, so INNER JOIN drops her.\nOrder မရှိလို့ မပါပါ။"
  },
  {
    "q": "JOIN without a keyword in front means…\nရှေ့မှာ ဘာမှမပါတဲ့ JOIN က…",
    "options": ["LEFT JOIN", "INNER JOIN", "CROSS JOIN"],
    "answer": 1,
    "why": "Plain JOIN is an INNER JOIN.\nJOIN = INNER JOIN ပါ။"
  }
]
```
