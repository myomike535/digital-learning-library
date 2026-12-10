## What you will learn

- Aggregate functions: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`
- Group rows with `GROUP BY`
- Filter groups with `HAVING` — and how it differs from `WHERE`

Aggregate Function များသည် Row အများအပြားမှ စုစုပေါင်း၊ ပျမ်းမျှနှင့် အရေအတွက်များကို တွက်ချက်ပေးသည်။

## Many rows → one answer

For the four sample orders:

| Function | Result | အဓိပ္ပာယ် |
|---|---|---|
| `COUNT(*)` | 4 | Order အရေအတွက် = 4 |
| `SUM(Amount)` | 40,000 | စုစုပေါင်း = 40,000 |
| `AVG(Amount)` | 10,000 | ပျမ်းမျှ = 10,000 |
| `MIN` / `MAX` | 5,000 / 15,000 | အနည်းဆုံး 5,000 / အများဆုံး 15,000 |

```sql
SELECT COUNT(*) AS Cnt, SUM(Amount) AS Total, AVG(Amount) AS Avg,
       MIN(Amount) AS MinA, MAX(Amount) AS MaxA
FROM dbo.LabOrders;
```

## Practical 04 — customer totals

`GROUP BY` makes one group per customer; the aggregates are then calculated **per group**. `HAVING` keeps only the groups whose total is at least 10,000.

`GROUP BY` က customer တစ်ယောက်ချင်းစီအတွက် group တစ်ခုစီ လုပ်ပြီး aggregate ကို group တစ်ခုချင်းအလိုက် တွက်ပါတယ်။ `HAVING` က total 10,000 နဲ့ အထက် group တွေကိုပဲ ထားပါတယ်။

```sql
SELECT CustomerID,
       COUNT(*) AS OrderCount,
       SUM(Amount) AS TotalAmount
FROM dbo.LabOrders
GROUP BY CustomerID
HAVING SUM(Amount) >= 10000
ORDER BY TotalAmount DESC;
```

Expected result:

| CustomerID | OrderCount | TotalAmount |
|---|---|---|
| 1 | 2 | 27000.00 |

## WHERE vs HAVING

The order is always: **WHERE rows → GROUP BY → HAVING groups**.

- `WHERE` filters **rows before** grouping.
- `HAVING` filters **groups after** grouping — it can use aggregates like `SUM(Amount)`.

`WHERE` က group မဖွဲ့ခင် Row တွေကို စစ်ပြီး `HAVING` က group ဖွဲ့ပြီးမှ Group တွေကို စစ်ပါတယ်။ `SUM(Amount)` လို aggregate ကို HAVING မှာပဲ သုံးလို့ရပါတယ်။

> [!TRY]
> Remove the `HAVING` line and look at every customer's total. Answer: 1 = 27,000; 2 = 8,000; 3 = 5,000.
>
> HAVING ကို ဖယ်ပြီး Customer တစ်ဦးချင်းစီ၏ Total ကို ကြည့်ပါ။ အဖြေ: 1 = 27,000; 2 = 8,000; 3 = 5,000။

```quiz
[
  {
    "q": "What does COUNT(*) return for the sample orders?\nSample order တွေအတွက် COUNT(*) က ဘာပြန်ပေးမလဲ?",
    "options": ["3", "4", "40,000"],
    "answer": 1,
    "why": "There are four orders: 101, 102, 103, 104.\nOrder ၄ ခု ရှိပါတယ်။"
  },
  {
    "q": "Which clause filters groups after GROUP BY?\nGROUP BY ပြီးနောက် Group တွေကို စစ်ထုတ်တာ ဘယ် clause လဲ?",
    "options": ["WHERE", "HAVING", "ORDER BY"],
    "answer": 1,
    "why": "WHERE filters rows before grouping; HAVING filters groups.\nWHERE က Row၊ HAVING က Group ကို စစ်ပါတယ်။"
  },
  {
    "q": "Without HAVING, what is customer 2's total?\nHAVING မပါရင် customer 2 ရဲ့ total က ဘယ်လောက်လဲ?",
    "options": ["5,000", "8,000", "27,000"],
    "answer": 1,
    "why": "Customer 2 (Su) has one order of 8,000.\nCustomer 2 (Su) မှာ 8,000 order တစ်ခု ရှိပါတယ်။"
  },
  {
    "q": "Why does only customer 1 appear in Practical 04?\nPractical 04 မှာ customer 1 ပဲ ဘာကြောင့် ပေါ်သလဲ?",
    "options": ["Customer 1 has the lowest ID", "Only customer 1 has a total of 10,000 or more", "GROUP BY keeps the first group only"],
    "answer": 1,
    "why": "HAVING SUM(Amount) >= 10000 keeps only totals of 10,000+ (27,000).\nTotal 10,000 နဲ့ အထက် ရှိတာ customer 1 တစ်ယောက်ပဲ ဖြစ်ပါတယ်။"
  }
]
```
