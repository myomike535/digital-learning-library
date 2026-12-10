## The idea

Most JOIN bugs come from three mistakes: a **missing join condition**, the **wrong grain**, and **accidental filtering**. After every JOIN, check the **row count**. Don't hide mistakes with `DISTINCT` — check the keys and relationships again.

JOIN လုပ်ပြီး Row အရေအတွက် စစ်ပါ။ DISTINCT နဲ့ အမှားတွေ ဖုံးကွယ်မယ့်အစား Key နဲ့ Relationship ကို ပြန်စစ်ပါ။

## SQL example

```sql
SELECT c.name, SUM(o.amount) AS total
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| name | total |
|---|---|
| Ana | 200 |
| Ben | 50 |
| Cara | NULL |

Cara's total is `NULL`, not 0 — `SUM` of no values is `NULL`.

Cara ရဲ့ total က 0 မဟုတ်ဘဲ `NULL` ပါ — value မရှိတဲ့ `SUM` က `NULL` ဖြစ်ပါတယ်။

| Mistake | What goes wrong | ပြဿနာ |
|---|---|---|
| Missing join condition | Every row pairs with every row (an accidental CROSS JOIN) | Row အားလုံး တွဲမိ |
| Wrong grain | Summing a customer-level value after a one-to-many join counts it once per matching row | တစ်ကြိမ်ထက် ပိုရေတွက်မိ |
| Accidental filtering | A `WHERE` on the right side turns a LEFT JOIN into an INNER JOIN (lesson 11) | မရည်ရွယ်ဘဲ Row ပျောက် |

> [!MISTAKE] Missing join condition
> Forgetting the `ON` condition pairs every customer with every order, so each customer "gets" all orders:
>
> ```sql
> SELECT c.name, SUM(o.amount) AS total
> FROM customers c, orders o        -- no join condition!
> GROUP BY c.id, c.name;
> -- Ana 350, Ben 350, Cara 350
> ```
>
> `ON` condition မေ့ရင် Customer တိုင်းက Order အားလုံးရဲ့ total (350) ရပါတယ်။ JOIN ပြီးတိုင်း Row အရေအတွက်ကို စစ်ပါ။

**Key takeaway:** aggregate at the correct grain before combining summaries.

**အဓိက အချက်:** Summary တွေ မပေါင်းခင် grain မှန်မှန်နဲ့ aggregate လုပ်ပါ။

> [!TRY]
> Return zero instead of `NULL` for customers without orders.
>
> Order မရှိသူအတွက် NULL အစား 0 ပြပါ။

```sql
SELECT c.name, COALESCE(SUM(o.amount), 0)
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name;
-- Ana 200, Ben 50, Cara 0
```

```quiz
[
  {
    "q": "What is SUM(o.amount) for Cara?\nCara အတွက် SUM(o.amount) က ဘာလဲ?",
    "options": ["0", "NULL", "350"],
    "answer": 1,
    "why": "SUM over no values is NULL; use COALESCE for 0.\nValue မရှိရင် NULL ဖြစ်ပါတယ်။"
  },
  {
    "q": "Without a join condition, each customer's total is…\nJoin condition မပါရင် total က…",
    "options": ["Their own orders", "The total of all orders (350)", "0"],
    "answer": 1,
    "why": "Every customer pairs with every order.\nCustomer တိုင်း Order အားလုံးနဲ့ တွဲမိပါတယ်။"
  },
  {
    "q": "Is DISTINCT a good fix for unexpected extra rows?\nRow ပိုလာရင် DISTINCT နဲ့ ဖြေရှင်းသင့်သလား?",
    "options": ["Yes, always", "No — check keys and relationships first"],
    "answer": 1,
    "why": "DISTINCT can hide the real bug (wrong join or grain).\nအမှားကို ဖုံးကွယ်နိုင်ပါတယ်။"
  }
]
```
