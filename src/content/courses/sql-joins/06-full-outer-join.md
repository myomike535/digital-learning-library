## The idea

**FULL OUTER JOIN** keeps the matches **and** the unmatched rows from **both** sides.

နှစ်ဖက်လုံးက ကိုက်ညီတဲ့ Row နဲ့ မကိုက်ညီတဲ့ Row တွေပါ ထုတ်ပေးပါတယ်။

## SQL example

```sql
SELECT c.name, o.order_id
FROM customers c
FULL OUTER JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| NULL | 104 |
| NULL | 105 |
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |
| Cara | NULL |

**Key takeaway:** Cara **and** the unmatched orders all stay — 6 rows.

**အဓိက အချက်:** Cara နဲ့ မကိုက်ညီတဲ့ Order တွေ အားလုံး ကျန်တယ် — ၆ ကြောင်း။

> [!NOTE]
> FULL OUTER JOIN is not natively supported by MySQL. SQLite supports it from version 3.39.
>
> MySQL မှာ FULL OUTER JOIN တိုက်ရိုက် မရှိပါ။ SQLite 3.39 နဲ့ အထက်မှာ ရပါတယ်။

> [!TRY]
> Identify all unmatched customer **or** order rows.
>
> မကိုက်ညီတဲ့ Customer (သို့) Order Row အားလုံးကို ရှာပါ။

```sql
SELECT c.name, o.order_id
FROM customers c
FULL OUTER JOIN orders o ON c.id = o.customer_id
WHERE c.id IS NULL OR o.order_id IS NULL;
```

| name | order_id |
|---|---|
| Cara | NULL |
| NULL | 104 |
| NULL | 105 |

```quiz
[
  {
    "q": "How many rows does the FULL OUTER JOIN return?\nFULL OUTER JOIN က Row ဘယ်နှစ်ကြောင်း ပြန်ပေးမလဲ?",
    "options": ["4", "5", "6"],
    "answer": 2,
    "why": "3 matches + Cara + orders 104 and 105.\nကိုက်ညီတာ ၃ + Cara + 104, 105။"
  },
  {
    "q": "Which filter keeps only unmatched rows?\nမကိုက်ညီတဲ့ Row ကိုပဲ ဘယ် filter နဲ့ ယူမလဲ?",
    "options": ["WHERE c.id IS NULL OR o.order_id IS NULL", "WHERE c.id = o.customer_id", "WHERE o.amount > 0"],
    "answer": 0,
    "why": "An unmatched row has NULL on one side.\nတစ်ဖက်မှာ NULL ဖြစ်နေပါတယ်။"
  },
  {
    "q": "Which database does NOT support FULL OUTER JOIN natively?\nဘယ် database မှာ FULL OUTER JOIN တိုက်ရိုက် မရှိသလဲ?",
    "options": ["SQLite 3.39+", "MySQL", "Both"],
    "answer": 1,
    "why": "MySQL has no native FULL OUTER JOIN; SQLite 3.39+ does.\nMySQL မှာ မရှိပါ။"
  }
]
```
