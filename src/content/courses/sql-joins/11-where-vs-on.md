## The idea

In an **outer join**, *where* you put a condition changes the result:

- A condition in **ON** decides **which rows get joined** — left rows are still kept.
- A condition in **WHERE** filters the **result after the join** — it can remove the left rows you wanted to keep.

ON မှာ စစ်ရင် ဘယ် Row တွေ ချိတ်မလဲ သတ်မှတ်ပါတယ်။ WHERE မှာ စစ်ရင် Join ပြီးမှ Result ကို စစ်ပါတယ်။

## SQL example — condition in ON

```sql
SELECT c.name, o.order_id
FROM customers c
LEFT JOIN orders o
  ON c.id = o.customer_id AND o.amount >= 100
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| Ana | 101 |
| Ben | NULL |
| Cara | NULL |

Only order 101 (amount 120) passes `amount >= 100`, but **all three customers remain** — Ben and Cara simply get `NULL`.

`amount >= 100` ကို order 101 တစ်ခုပဲ ကျော်ပေမဲ့ Customer ၃ ယောက်လုံး ကျန်ပါတယ် — Ben နဲ့ Cara မှာ `NULL` ဖြစ်ပါတယ်။

**Key takeaway:** all customers remain when the right-side condition is in `ON`.

> [!TRY]
> Move the amount condition to `WHERE` and compare.
>
> Amount condition ကို `WHERE` ကို ရွှေ့ပြီး နှိုင်းယှဉ်ပါ။

```sql
SELECT c.name, o.order_id
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.amount >= 100;
```

| name | order_id |
|---|---|
| Ana | 101 |

Now only **1 row** is left: `WHERE` runs after the join, and `NULL >= 100` is not true, so Ben and Cara are removed. The LEFT JOIN has quietly become an INNER JOIN.

အခု **၁ ကြောင်း** ပဲ ကျန်ပါတယ် — `WHERE` က Join ပြီးမှ run ပြီး `NULL >= 100` က true မဖြစ်လို့ Ben နဲ့ Cara ပျောက်ပါတယ်။ LEFT JOIN က INNER JOIN လို ဖြစ်သွားပါတယ်။

> [!WARNING]
> A `WHERE` condition on a nullable right-side column may remove the unmatched left rows. Put right-side filters in `ON` when you want to keep every left row.
>
> ညာဘက် Column ကို WHERE မှာ စစ်ရင် မကိုက်ညီတဲ့ ဘယ်ဘက် Row တွေ ပျောက်နိုင်ပါတယ်။

```quiz
[
  {
    "q": "Condition in ON (LEFT JOIN): how many customers are in the result?\nCondition ကို ON မှာ ထားရင် Customer ဘယ်နှယောက် ပါမလဲ?",
    "options": ["1", "3"],
    "answer": 1,
    "why": "ON only decides what joins; every left row stays.\nဘယ်ဘက် Row အားလုံး ကျန်ပါတယ်။"
  },
  {
    "q": "Condition moved to WHERE: how many rows?\nWHERE ကို ရွှေ့ရင် Row ဘယ်နှစ်ကြောင်းလဲ?",
    "options": ["1", "3", "5"],
    "answer": 0,
    "why": "WHERE filters after the join; NULL >= 100 is not true.\nJoin ပြီးမှ စစ်လို့ ၁ ကြောင်းပဲ ကျန်ပါတယ်။"
  },
  {
    "q": "When does a LEFT JOIN behave like an INNER JOIN?\nLEFT JOIN က INNER JOIN လို ဘယ်အချိန် ဖြစ်သွားသလဲ?",
    "options": ["When WHERE filters a right-side column", "When ON has two conditions", "Never"],
    "answer": 0,
    "why": "Unmatched rows have NULL on the right and fail the WHERE test.\nညာဘက် NULL Row တွေ WHERE မှာ ပယ်ခံရပါတယ်။"
  }
]
```
