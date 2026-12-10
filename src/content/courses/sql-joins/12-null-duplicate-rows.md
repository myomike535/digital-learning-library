## The idea

`NULL` means a value that is **unknown or missing**. And when several orders share one customer key, the customer's name **repeats** — that's not necessarily an error.

NULL ဆိုတာ မသိရသေးတဲ့ သို့မဟုတ် မရှိတဲ့ Value ကို ဖော်ပြပါတယ်။ Key တူတဲ့ Order များရင် Customer နာမည် ထပ်ပါမယ်။

## SQL example

```sql
SELECT c.name,
       COUNT(o.order_id) AS orders,
       COUNT(*)          AS joined_rows
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | orders | joined_rows |
|---|---|---|
| Ana | 2 | 2 |
| Ben | 1 | 1 |
| Cara | 0 | 1 |

| | Counts | Cara |
|---|---|---|
| `COUNT(o.order_id)` | Non-NULL values only | **0** — her joined row has `order_id = NULL` |
| `COUNT(*)` | Rows | **1** — the LEFT JOIN still produced one row for her |

`COUNT(column)` က NULL ကို မရေတွက်ပါ — `COUNT(*)` က Row ကို ရေတွက်ပါတယ်။ ဒါကြောင့် Cara အတွက် 0 နဲ့ 1 ကွာပါတယ်။

`NULL = NULL` is **UNKNOWN** in SQL, never true. Test with `IS NULL`:

SQL မှာ `NULL = NULL` က true မဟုတ်ဘဲ UNKNOWN ပါ — `IS NULL` နဲ့ စစ်ပါ:

```sql
SELECT NULL = NULL AS eq, NULL IS NULL AS is_null;
```

| eq | is_null |
|---|---|
| NULL | 1 |

**Key takeaway:** repeated names are not necessarily erroneous duplicates — Ana appears twice because she has two orders.

**အဓိက အချက်:** နာမည် ထပ်တိုင်း အမှား မဟုတ်ပါ — Ana မှာ order ၂ ခု ရှိလို့ ၂ ခါ ပေါ်တာပါ။

> [!TRY]
> Count the matched orders for each customer.
>
> Customer တစ်ယောက်ချင်းစီရဲ့ ကိုက်ညီတဲ့ Order အရေအတွက်ကို ရေတွက်ပါ။

```sql
SELECT c.name, COUNT(o.order_id)
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name;
-- Ana 2, Ben 1, Cara 0
```

```quiz
[
  {
    "q": "COUNT(o.order_id) for Cara?\nCara အတွက် COUNT(o.order_id) က ဘာလဲ?",
    "options": ["0", "1", "NULL"],
    "answer": 0,
    "why": "Her only joined row has order_id NULL, which COUNT(column) skips.\nNULL ကို မရေတွက်ပါ။"
  },
  {
    "q": "COUNT(*) for Cara?\nCara အတွက် COUNT(*) က ဘာလဲ?",
    "options": ["0", "1"],
    "answer": 1,
    "why": "COUNT(*) counts rows, and the LEFT JOIN made one row for her.\nRow ကို ရေတွက်လို့ 1 ပါ။"
  },
  {
    "q": "What is NULL = NULL in SQL?\nSQL မှာ NULL = NULL က ဘာလဲ?",
    "options": ["TRUE", "FALSE", "UNKNOWN (NULL)"],
    "answer": 2,
    "why": "Comparisons with NULL are unknown; use IS NULL.\nIS NULL နဲ့ စစ်ပါ။"
  }
]
```
