## What you will learn

- Combine two tables with `JOIN … ON` a shared key
- The difference between `INNER JOIN` and `LEFT JOIN`
- Find rows that have **no** match

JOIN က Table နှစ်ခုကို ဆက်နွယ်သော Key ဖြင့် ပေါင်းစပ်ပေးသည်။ INNER JOIN က ကိုက်ညီသော Row များသာ ပြန်ပေးပြီး LEFT JOIN က ဘယ်ဘက် Table ရှိ Row အားလုံးကို ပြန်ပေးသည်။

## INNER JOIN vs LEFT JOIN

| | Returns | ပြန်ပေးတာ |
|---|---|---|
| `INNER JOIN` | Only rows that **match** in both tables | ကိုက်ညီတဲ့ Row တွေသာ |
| `LEFT JOIN` | **All** rows of the left table, plus matches (or `NULL`) | ဘယ်ဘက် Table ရဲ့ Row အားလုံး + ကိုက်ညီမှု (မရှိရင် NULL) |

In our data, May has no orders — so INNER JOIN leaves her out, and LEFT JOIN keeps her with `NULL`.

May မှာ order မရှိလို့ INNER JOIN မှာ မပါဘဲ LEFT JOIN မှာ NULL နဲ့ ပါလာပါတယ်။

## Practical 05 — match customers to orders

```sql
SELECT c.CustomerName, o.OrderID, o.Amount
FROM dbo.LabCustomers AS c
INNER JOIN dbo.LabOrders AS o
    ON c.CustomerID = o.CustomerID;

SELECT c.CustomerName, o.OrderID
FROM dbo.LabCustomers AS c
LEFT JOIN dbo.LabOrders AS o
    ON c.CustomerID = o.CustomerID;
```

`c` and `o` are short **aliases** for the two tables; `ON` says which columns must match.

`c` နဲ့ `o` က Table နာမည် အတိုကောက် (alias) ဖြစ်ပြီး `ON` က ဘယ် Column တွေ တူရမလဲ ပြောပါတယ်။

INNER JOIN result (4 rows — May is missing):

| CustomerName | OrderID | Amount |
|---|---|---|
| Aung | 101 | 12000.00 |
| Su | 102 | 8000.00 |
| Aung | 103 | 15000.00 |
| Myo | 104 | 5000.00 |

LEFT JOIN result (5 rows — May with `NULL`):

| CustomerName | OrderID |
|---|---|
| Aung | 101 |
| Aung | 103 |
| Su | 102 |
| Myo | 104 |
| May | NULL |

> [!NOTE]
> Without `ORDER BY`, SQL Server may return the rows in a different order on your machine. Add `ORDER BY` when the order matters.
>
> ORDER BY မပါရင် Row အစဉ်က သင့်စက်မှာ မတူနိုင်ပါတယ်။ အစဉ် အရေးကြီးရင် ORDER BY ထည့်ပါ။

> [!TRY]
> Find customers **without** orders using `LEFT JOIN` and `WHERE o.OrderID IS NULL`. Answer: May.
>
> Order မရှိသော Customer ကို LEFT JOIN နှင့် WHERE o.OrderID IS NULL သုံး၍ ရှာပါ။ အဖြေ: May။

```quiz
[
  {
    "q": "Which JOIN keeps May (who has no orders)?\nOrder မရှိတဲ့ May ကို ဘယ် JOIN က ထားပေးသလဲ?",
    "options": ["INNER JOIN", "LEFT JOIN", "Neither"],
    "answer": 1,
    "why": "LEFT JOIN keeps every customer; the order columns become NULL.\nLEFT JOIN က customer အားလုံးကို ထားပြီး order column တွေ NULL ဖြစ်ပါတယ်။"
  },
  {
    "q": "How many rows does the INNER JOIN return?\nINNER JOIN က Row ဘယ်နှစ်ကြောင်း ပြန်ပေးမလဲ?",
    "options": ["4", "5", "8"],
    "answer": 0,
    "why": "Only the 4 orders have a matching customer.\nကိုက်ညီတဲ့ order ၄ ခုပဲ ပါပါတယ်။"
  },
  {
    "q": "What does ON c.CustomerID = o.CustomerID do?\nON c.CustomerID = o.CustomerID က ဘာလုပ်သလဲ?",
    "options": ["Sorts by CustomerID", "Says which columns must match", "Filters out NULL rows"],
    "answer": 1,
    "why": "ON defines the join condition between the two tables.\nON က Table နှစ်ခုကို ဘယ်လို ချိတ်မလဲ သတ်မှတ်ပါတယ်။"
  },
  {
    "q": "Which filter finds customers without orders after a LEFT JOIN?\nLEFT JOIN ပြီးနောက် order မရှိသူကို ဘယ် filter နဲ့ ရှာမလဲ?",
    "options": ["WHERE o.OrderID IS NULL", "WHERE o.OrderID = 0", "WHERE c.CustomerID IS NULL"],
    "answer": 0,
    "why": "Unmatched rows have NULL in the order columns.\nကိုက်ညီမှု မရှိတဲ့ Row တွေမှာ order column က NULL ဖြစ်ပါတယ်။"
  }
]
```
