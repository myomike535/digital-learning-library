## What you will learn

- A **subquery**: a query inside another query
- A **CTE** (Common Table Expression): a named result set used by one query
- When each one makes a query easier to read

Subquery ဆိုသည်မှာ Query တစ်ခုအတွင်း ထည့်သွင်းထားသော Query ဖြစ်သည်။ CTE (Common Table Expression) က Query တစ်ခုအတွင်း ယာယီအမည်ပေးထားသော Result Set ဖြစ်သည်။

## Break a complex query into smaller steps

Both tools follow the same idea: **inner query → intermediate result → outer query**. You solve a small question first, then use its answer.

နှစ်မျိုးလုံးက အတူတူပါပဲ — Inner query → Intermediate result → Outer query။ မေးခွန်းအသေးကို အရင်ဖြေပြီး အဲ့အဖြေကို ဆက်သုံးပါတယ်။

## Practical 06 — above average + CTE

```sql
SELECT OrderID, Amount FROM dbo.LabOrders
WHERE Amount > (SELECT AVG(Amount)
                FROM dbo.LabOrders);

;WITH CustomerTotals AS (
    SELECT CustomerID, SUM(Amount) AS Total
    FROM dbo.LabOrders GROUP BY CustomerID
)
SELECT CustomerID, Total FROM CustomerTotals
WHERE Total >= 10000;
```

The subquery calculates the average (10,000) first; the outer query keeps the orders above it.

Subquery က ပျမ်းမျှ (10,000) ကို အရင် တွက်ပြီး အပြင် query က အဲ့ထက် ကြီးတဲ့ order တွေကို ယူပါတယ်။

Expected result — above average:

| OrderID | Amount |
|---|---|
| 101 | 12000.00 |
| 103 | 15000.00 |

Expected result — CTE:

| CustomerID | Total |
|---|---|
| 1 | 27000.00 |

The semicolon before `WITH` ends any previous statement — a safe habit, because `WITH` must start a new statement.

`WITH` ရှေ့က `;` က အရင် statement ကို အဆုံးသတ်ပေးတာပါ — `WITH` က statement အသစ်ရဲ့ အစ ဖြစ်ရလို့ပါ။

| | Use it when | ဘယ်အချိန် သုံးမလဲ |
|---|---|---|
| **Subquery** | You need one value, e.g. orders above the average | ပျမ်းမျှထက်ကြီးသော Order ကို ရှာနိုင်သည် |
| **CTE** | A query has several steps and should read top to bottom | ရှုပ်သော Query ကို အဆင့်လိုက် ဖတ်ရလွယ်စေသည် |

> [!REMEMBER]
> A CTE exists only for the **next statement**. It is not a permanent table — querying `CustomerTotals` again afterwards gives `Invalid object name 'CustomerTotals'`.
>
> CTE သည် နောက်ဆက်တွဲ Statement တစ်ခုအတွက်သာ အကျုံးဝင်သည်။ Permanent Table မဟုတ်ပါ။

> [!TRY]
> Change the CTE filter to `WHERE Total < 10000`. Which customers appear? Answer: 2 (8,000) and 3 (5,000).
>
> CTE ရဲ့ filter ကို `WHERE Total < 10000` ပြောင်းကြည့်ပါ။ အဖြေ: customer 2 နဲ့ 3။

```quiz
[
  {
    "q": "What is a subquery?\nSubquery ဆိုတာ ဘာလဲ?",
    "options": ["A query inside another query", "A permanent table", "A type of index"],
    "answer": 0,
    "why": "The inner query runs first and its result is used by the outer query.\nအတွင်း query ရဲ့ ရလဒ်ကို အပြင် query က သုံးပါတယ်။"
  },
  {
    "q": "What is the average order amount in the sample data?\nSample data ရဲ့ ပျမ်းမျှ order amount က ဘယ်လောက်လဲ?",
    "options": ["8,000", "10,000", "12,000"],
    "answer": 1,
    "why": "40,000 total ÷ 4 orders = 10,000.\nစုစုပေါင်း 40,000 ÷ order ၄ ခု = 10,000။"
  },
  {
    "q": "How long does a CTE exist?\nCTE က ဘယ်လောက်ကြာ ရှိနေသလဲ?",
    "options": ["Until the server restarts", "For the next statement only", "Until you DROP it"],
    "answer": 1,
    "why": "A CTE belongs to the one statement that follows it.\nCTE က နောက်ဆက်တွဲ statement တစ်ခုအတွက်သာ ဖြစ်ပါတယ်။"
  },
  {
    "q": "Why write ;WITH with a semicolon?\n;WITH ကို ဘာကြောင့် semicolon နဲ့ ရေးသလဲ?",
    "options": ["It makes the CTE faster", "It ends the previous statement so WITH starts a new one", "It is required inside every CTE"],
    "answer": 1,
    "why": "WITH must begin a statement; the semicolon closes whatever came before.\nWITH က statement အသစ်ရဲ့ အစ ဖြစ်ရလို့ပါ။"
  }
]
```
