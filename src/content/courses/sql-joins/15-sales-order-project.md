## The idea

Build a report with **one row per customer**: their order count and total sales — including customers who haven't ordered yet.

Customer တစ်ယောက်ချင်းစီရဲ့ Order အရေအတွက်နဲ့ စုစုပေါင်းရောင်းရငွေကို Report တစ်ခုအဖြစ် ထုတ်ကြည့်ပါ။

## SQL example

```sql
SELECT c.name,
       COUNT(o.order_id)          AS orders,
       COALESCE(SUM(o.amount), 0) AS sales
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.id, c.name
ORDER BY sales DESC, c.id;
```

| name | orders | sales |
|---|---|---|
| Ana | 2 | 200 |
| Ben | 1 | 50 |
| Cara | 0 | 0 |

The recipe: **LEFT JOIN** (keep every customer) + **COUNT of the right-side key** (0 for no orders — lesson 12) + **COALESCE** for totals (0 instead of NULL — lesson 13).

LEFT JOIN (Customer အားလုံး ထား) + ညာဘက် key ကို COUNT (order မရှိရင် 0) + total အတွက် COALESCE (NULL အစား 0)။

**Key takeaway:** report grain — one row per customer.

**အဓိက အချက်:** Report grain — Customer တစ်ယောက် တစ်ကြောင်း။

> [!TRY]
> Add a report for **orphan and unassigned** orders.
>
> Orphan နဲ့ Customer မသတ်မှတ်ရသေးတဲ့ Order တွေအတွက် Report ထည့်ပါ။

```sql
SELECT o.*
FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id
WHERE c.id IS NULL;
```

| order_id | customer_id | amount |
|---|---|---|
| 104 | 9 | 70 |
| 105 | NULL | 30 |

## Release checklist

| Check | English | မြန်မာ |
|---|---|---|
| 1 | Confirm keys and cardinality | Key နဲ့ relationship (တစ်ခု/အများ) ကို အတည်ပြုပါ |
| 2 | Check unmatched rows and NULLs | မကိုက်ညီတဲ့ Row နဲ့ NULL တွေကို စစ်ပါ |
| 3 | Validate row counts and totals | Row အရေအတွက်နဲ့ total တွေကို စစ်ပါ |
| 4 | Inspect query plans with realistic data | Data အစစ်နီးပါးနဲ့ Query Plan ကို ကြည့်ပါ |

> [!REMEMBER]
> In production, use real **foreign keys** and explicit business rules for unassigned orders — the orphan in this course exists only for practice.
>
> Production မှာ foreign key အစစ်နဲ့ business rule ရှင်းရှင်း သုံးပါ — ဒီ course ရဲ့ orphan က လေ့ကျင့်ဖို့ပဲ ဖြစ်ပါတယ်။

**🎉 You have completed SQL JOINs Concept Mastery · VOL. 01.**

**SQL JOINs Concept Mastery · VOL. 01 ကို ပြီးဆုံးပါပြီ — ဂုဏ်ယူပါတယ်။**

```quiz
[
  {
    "q": "Why COUNT(o.order_id) instead of COUNT(*)?\nCOUNT(*) အစား COUNT(o.order_id) ဘာကြောင့် သုံးသလဲ?",
    "options": ["It is faster", "So customers without orders show 0", "COUNT(*) is not allowed with GROUP BY"],
    "answer": 1,
    "why": "COUNT(*) would count Cara's NULL row as 1.\nCOUNT(*) ဆိုရင် Cara က 1 ဖြစ်သွားပါမယ်။"
  },
  {
    "q": "What is the report's grain?\nReport ရဲ့ grain က ဘာလဲ?",
    "options": ["One row per order", "One row per customer", "One row per product"],
    "answer": 1,
    "why": "GROUP BY c.id, c.name gives one row per customer.\nCustomer တစ်ယောက် တစ်ကြောင်း ဖြစ်ပါတယ်။"
  },
  {
    "q": "Which orders does the orphan report return?\nOrphan report က ဘယ် Order တွေ ပြန်ပေးသလဲ?",
    "options": ["101 and 102", "104 and 105", "103"],
    "answer": 1,
    "why": "104 points to a missing customer; 105 has none.\nCustomer မရှိတဲ့ order ၂ ခုပါ။"
  }
]
```
