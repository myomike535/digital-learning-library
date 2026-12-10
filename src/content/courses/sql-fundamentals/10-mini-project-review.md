## What you will build

A **retail sales report**: every customer with their order count and revenue — including customers who have not ordered yet.

Customer တစ်ဦးချင်းစီ၏ Order Count နှင့် Revenue ကို Report ထုတ်ပါ။ Order မရှိသူလည်း ပါဝင်ရမည်။

This one query uses almost everything from the course: `LEFT JOIN` (lesson 06), `COUNT` / `SUM` with `GROUP BY` (lesson 05) and `ORDER BY` (lesson 04).

ဒီ query တစ်ခုတည်းမှာ LEFT JOIN (lesson 06)၊ COUNT / SUM နဲ့ GROUP BY (lesson 05) နဲ့ ORDER BY (lesson 04) အားလုံး ပါပါတယ်။

## Final project — customer sales report

```sql
SELECT c.CustomerName, COUNT(o.OrderID) AS Orders,
       COALESCE(SUM(o.Amount), 0) AS Revenue
FROM dbo.LabCustomers AS c
LEFT JOIN dbo.LabOrders AS o
    ON c.CustomerID = o.CustomerID
GROUP BY c.CustomerID, c.CustomerName
ORDER BY Revenue DESC, c.CustomerID;
```

Expected result:

| CustomerName | Orders | Revenue |
|---|---|---|
| Aung | 2 | 27,000 |
| Su | 1 | 8,000 |
| Myo | 1 | 5,000 |
| May | 0 | 0 |

`COALESCE(SUM(o.Amount), 0)` turns May's empty sum (`NULL`) into `0`, so the report shows a number for everyone.

`COALESCE(SUM(o.Amount), 0)` က May ရဲ့ `NULL` total ကို `0` အဖြစ် ပြောင်းပေးလို့ customer တိုင်းမှာ ဂဏန်း ပေါ်ပါတယ်။

## Check your knowledge

| Question | Answer | အဖြေ |
|---|---|---|
| **Q1.** WHERE vs HAVING? | WHERE: row filter. HAVING: group filter. | WHERE က Row၊ HAVING က Group ကို စစ်တယ် |
| **Q2.** Which JOIN keeps May? | LEFT JOIN — it keeps every customer | LEFT JOIN (Customers ကို ဘယ်ဘက်ထားပါ) |
| **Q3.** Why `COUNT(o.OrderID)`? | It ignores NULL, so May gets 0 | NULL ကို မရေတွက်၍ May အတွက် 0 ရသည် |
| **Q4.** Is an index always faster? | No — check the plan and IO | မဟုတ်ပါ။ Plan နှင့် IO ကို တိုင်းတာပါ |

Why Q3 matters — `COUNT(*)` counts rows, so May's single LEFT JOIN row would be counted as **1**:

Q3 ဘာကြောင့် အရေးကြီးလဲ — `COUNT(*)` က Row ကို ရေတွက်လို့ May ရဲ့ LEFT JOIN Row တစ်ကြောင်းကို **1** လို့ ရေတွက်ပါတယ်:

| CustomerName | COUNT(*) | COUNT(o.OrderID) |
|---|---|---|
| Aung | 2 | 2 |
| Su | 1 | 1 |
| Myo | 1 | 1 |
| May | **1** ✗ | **0** ✓ |

> [!TRY] Next step
> Rebuild the project yourself. Add more sample data, then extend the report with a **date filter**, the **total revenue** and the **top customer**.
>
> Project ကို ကိုယ်တိုင် ပြန်ရေးပါ။ Sample Data ထပ်ထည့်ပြီး Date Filter၊ Total Revenue နှင့် Top Customer Report ပြုလုပ်ကြည့်ပါ။

**🎉 You have completed SQL Fundamentals · VOL. 01.**

**SQL Fundamentals · VOL. 01 ကို ပြီးဆုံးပါပြီ — ဂုဏ်ယူပါတယ်။**

```quiz
[
  {
    "q": "Why use LEFT JOIN in the report?\nReport မှာ LEFT JOIN ကို ဘာကြောင့် သုံးသလဲ?",
    "options": ["It is faster than INNER JOIN", "So customers without orders (May) still appear", "To sort by revenue"],
    "answer": 1,
    "why": "INNER JOIN would drop May; LEFT JOIN keeps every customer.\nINNER JOIN ဆိုရင် May ပျောက်သွားပါမယ်။"
  },
  {
    "q": "What does COUNT(*) give for May?\nMay အတွက် COUNT(*) က ဘာပြမလဲ?",
    "options": ["0", "1", "NULL"],
    "answer": 1,
    "why": "COUNT(*) counts her LEFT JOIN row; COUNT(o.OrderID) skips the NULL and gives 0.\nCOUNT(*) က Row ကို ရေတွက်လို့ 1၊ COUNT(o.OrderID) က 0 ပါ။"
  },
  {
    "q": "What does COALESCE(SUM(o.Amount), 0) do?\nCOALESCE(SUM(o.Amount), 0) က ဘာလုပ်သလဲ?",
    "options": ["Rounds the sum", "Replaces a NULL sum with 0", "Counts the orders"],
    "answer": 1,
    "why": "SUM over no rows is NULL; COALESCE returns the first non-NULL value.\nNULL ဖြစ်နေရင် 0 နဲ့ အစားထိုးပါတယ်။"
  },
  {
    "q": "WHERE vs HAVING — which filters groups?\nWHERE နဲ့ HAVING — Group ကို စစ်တာ ဘယ်ဟာလဲ?",
    "options": ["WHERE", "HAVING", "Both"],
    "answer": 1,
    "why": "WHERE filters rows before grouping; HAVING filters the groups.\nWHERE က Row၊ HAVING က Group ပါ။"
  }
]
```
