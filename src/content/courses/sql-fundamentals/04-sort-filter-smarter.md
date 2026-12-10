## What you will learn

- Sort results with `ORDER BY` (`ASC` / `DESC`)
- Return only the first rows with `TOP (n)`
- Match text patterns with `LIKE` and `%`
- Find missing values with `IS NULL`

ORDER BY က Result များကို အစဉ်လိုက်စီပေးသည်။ TOP က ပြန်ရမည့် Row အရေအတွက်ကို ကန့်သတ်သည်။

## Four tools

| Tool | What it does | ဘာလုပ်သလဲ |
|---|---|---|
| `ASC` / `DESC` | Smallest → largest / largest → smallest | ငယ်စဉ်ကြီးလိုက် / ကြီးစဉ်ငယ်လိုက် |
| `TOP (n)` | In SQL Server, return the first *n* rows | SQL Server တွင် ပထမ n rows ရွေးရန် |
| `LIKE` | `%` stands for any number of characters | % က စာလုံး သုညလုံး သို့မဟုတ် အများအပြားကို ကိုယ်စားပြုသည် |
| `IS NULL` | Find rows that have no value | တန်ဖိုးမရှိသော Row ကို ရှာရန် |

## Practical 03 — TOP, pattern, NULL

```sql
SELECT TOP (2) OrderID, Amount
FROM dbo.LabOrders
ORDER BY Amount DESC, OrderID;

SELECT CustomerName FROM dbo.LabCustomers
WHERE CustomerName LIKE N'M%';

SELECT CustomerName FROM dbo.LabCustomers
WHERE City IS NULL;
```

Expected result — the top 2 orders:

| OrderID | Amount |
|---|---|
| 103 | 15000.00 |
| 101 | 12000.00 |

The second query returns **Myo** and **May** (names starting with M). The third returns **May** (no city).

ဒုတိယ query က **Myo** နဲ့ **May** (M နဲ့ စတဲ့ နာမည်) ကို ပြန်ပေးပြီး တတိယ query က City မရှိတဲ့ **May** ကို ပြန်ပေးပါတယ်။

`ORDER BY Amount DESC, OrderID` sorts by amount (largest first); if two amounts were equal, `OrderID` decides. Always use `ORDER BY` with `TOP` — without it, "the first 2 rows" is not defined.

Amount အကြီးဆုံးကနေ စီပြီး Amount တူရင် OrderID နဲ့ ဆက်စီပါတယ်။ TOP ကို ORDER BY နဲ့ အမြဲ တွဲသုံးပါ — မဟုတ်ရင် "ပထမ ၂ ကြောင်း" ဆိုတာ ဘယ်ဟာလဲ မသေချာပါဘူး။

> [!MISTAKE]
> Don't test for NULL with `= NULL` — it returns **no rows**, not even May's. Use `IS NULL`. And always pair `TOP` with a clear `ORDER BY`.
>
> NULL ကို `= NULL` ဖြင့် မစစ်ပါနှင့် (Row တစ်ကြောင်းမှ မရပါ)။ IS NULL သုံးပါ။ TOP ကို တည်ငြိမ်သော ORDER BY နှင့် တွဲသုံးပါ။

```sql
SELECT CustomerName FROM dbo.LabCustomers
WHERE City = NULL;   -- returns 0 rows
```

> [!TRY]
> Find the customers whose name starts with **M**. Answer: Myo, May.
>
> M ဖြင့်စသော Customer များကို ရှာပါ။ အဖြေ: Myo, May။

```quiz
[
  {
    "q": "Which keyword sorts from largest to smallest?\nအကြီးဆုံးကနေ အငယ်ဆုံး စီဖို့ ဘာသုံးမလဲ?",
    "options": ["ASC", "DESC", "TOP"],
    "answer": 1,
    "why": "DESC = descending (largest first); ASC is the default.\nDESC က ကြီးစဉ်ငယ်လိုက် စီပါတယ်။"
  },
  {
    "q": "What does LIKE N'M%' match?\nLIKE N'M%' က ဘာနဲ့ ကိုက်ညီသလဲ?",
    "options": ["Names that end with M", "Names that start with M", "Names that are exactly 'M%'"],
    "answer": 1,
    "why": "% stands for any characters after the M.\n% က M နောက်က စာလုံး ဘယ်နှလုံးမဆိုကို ကိုယ်စားပြုပါတယ်။"
  },
  {
    "q": "How do you find customers with no city?\nCity မရှိတဲ့ customer ကို ဘယ်လို ရှာမလဲ?",
    "options": ["WHERE City = NULL", "WHERE City IS NULL", "WHERE City = ''"],
    "answer": 1,
    "why": "= NULL is never true; IS NULL is the correct test.\n= NULL က ဘယ်တော့မှ true မဖြစ်ပါ — IS NULL ကိုသုံးပါ။"
  },
  {
    "q": "Why use ORDER BY together with TOP?\nTOP ကို ORDER BY နဲ့ ဘာကြောင့် တွဲသုံးရသလဲ?",
    "options": ["It makes the query faster", "Without it, which rows are \"first\" is not defined", "TOP does not work without it"],
    "answer": 1,
    "why": "SQL tables have no built-in order; ORDER BY defines it.\nTable တွေမှာ မူလ အစဉ် မရှိလို့ ORDER BY နဲ့ သတ်မှတ်ရပါတယ်။"
  }
]
```
