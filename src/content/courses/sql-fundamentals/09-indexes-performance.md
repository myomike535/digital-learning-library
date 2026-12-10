## What you will learn

- What an index is, and **clustered** vs **nonclustered**
- **Scan** vs **seek**
- How to **measure** with `SET STATISTICS IO` and the execution plan

Index သည် စာအုပ်အညွှန်းကဲ့သို့ Data ရှာဖွေမှုကို မြန်စေနိုင်သည်။ သို့သော် Index များလာလျှင် Storage နှင့် Data ပြင်ဆင်စရိတ်လည်း တိုးနိုင်သည်။

## Find matching rows efficiently

An index works like the index at the back of a book: instead of reading every page, you jump to the right place. But every index takes storage and must be updated when data changes — more is not always better.

Index က စာအုပ် နောက်ဆုံးက အညွှန်းလိုပါပဲ — စာမျက်နှာ အားလုံး မဖတ်ဘဲ လိုတဲ့နေရာကို တန်းသွားနိုင်ပါတယ်။ ဒါပေမဲ့ Index တိုင်း နေရာယူပြီး Data ပြင်တိုင်း update လုပ်ရလို့ များလေ ကောင်းလေ မဟုတ်ပါဘူး။

| Index type | How it works | ရှင်းလင်းချက် |
|---|---|---|
| **Clustered** | The leaf level holds the data rows themselves — only **one** per table | Leaf level တွင် Data Rows ရှိသည်။ Table တစ်ခုလျှင် တစ်ခုသာ |
| **Nonclustered** | A separate structure that points to the rows | သီးခြား Index Structure ဖြင့် Row ရှာရန် ကူညီသည် |

| Access | Meaning | အဓိပ္ပာယ် |
|---|---|---|
| **Scan** | Rows / pages are examined one after another | Row / page တွေကို တစ်ခုပြီးတစ်ခု စစ်တယ် |
| **Seek** | The engine navigates straight to the matching key | ကိုက်ညီတဲ့ key ဆီ တိုက်ရိုက် သွားတယ် |

## Practical 08 — compare logical reads

```sql
SET STATISTICS IO ON;
SELECT OrderID, Amount FROM dbo.LabOrders
WHERE CustomerID = 1;
CREATE INDEX IX_LabOrders_CustomerID
ON dbo.LabOrders(CustomerID) INCLUDE (Amount);
SELECT OrderID, Amount FROM dbo.LabOrders
WHERE CustomerID = 1;
SET STATISTICS IO OFF;
```

`INCLUDE (Amount)` stores `Amount` inside the index too, so the query can be answered from the index alone.

`INCLUDE (Amount)` က Amount ကို index ထဲမှာပါ သိမ်းထားလို့ query ကို index တစ်ခုတည်းနဲ့ ဖြေနိုင်ပါတယ်။

When we ran this on SQL Server 2019, the **Messages** tab showed the same numbers before and after the index:

```text
Table 'LabOrders'. Scan count 1, logical reads 2, physical reads 0, ...
```

That is expected: with only 4 sample rows, everything fits on one or two pages, so the index cannot save any reads. On a table with thousands of rows the difference shows up.

ကျွန်တော်တို့ SQL Server 2019 မှာ run ကြည့်တော့ index မတိုင်ခင်/ပြီးနောက် logical reads 2 အတူတူပါပဲ။ Sample Row ၄ ခုသာ ရှိလို့ပါ — Row ထောင်ချီ ရှိတဲ့ table မှာမှ ကွာခြားမှု ပေါ်လာပါမယ်။

> [!REMEMBER] Measure, don't guess
> Check **logical reads** in the SSMS **Messages** tab and the **Actual Execution Plan**. With only 4 sample rows, an index seek is not guaranteed. Test several times before you decide.
>
> SSMS Messages ထဲရှိ logical reads နှင့် Actual Execution Plan ကို စစ်ပါ။ Sample Row ၄ ခုသာရှိသဖြင့် Index Seek ဖြစ်မည်ဟု အာမခံမထားပါ။ အကြိမ်ကြိမ် စမ်းပြီးမှ ဆုံးဖြတ်ပါ။

> [!TRY]
> For `WHERE CustomerID = 1` the result is the same with and without the index: orders **101 and 103**. An index changes speed, never the answer.
>
> WHERE CustomerID = 1 အတွက် Result သည် Index မထည့်မီနှင့် ထည့်ပြီး တူညီရမည် (101, 103)။

```quiz
[
  {
    "q": "How many clustered indexes can a table have?\nTable တစ်ခုမှာ Clustered index ဘယ်နှစ်ခု ရှိနိုင်သလဲ?",
    "options": ["One", "Two", "As many as you like"],
    "answer": 0,
    "why": "The clustered index holds the rows themselves, so there is only one.\nClustered index က Data rows ကိုယ်တိုင် ဖြစ်လို့ တစ်ခုသာ ရှိနိုင်ပါတယ်။"
  },
  {
    "q": "Does adding an index change a query's result?\nIndex ထည့်ရင် query ရလဒ် ပြောင်းသလား?",
    "options": ["Yes, it returns more rows", "No — only how fast it runs", "Yes, it sorts the result"],
    "answer": 1,
    "why": "Indexes affect speed and storage, not the answer (101, 103 in both cases).\nIndex က အမြန်နှုန်းကိုပဲ ပြောင်းပါတယ်။"
  },
  {
    "q": "Why did logical reads stay at 2 in our test?\nကျွန်တော်တို့ test မှာ logical reads 2 ဘာကြောင့် မပြောင်းသလဲ?",
    "options": ["The index failed to build", "The table has only 4 rows", "STATISTICS IO was off"],
    "answer": 1,
    "why": "Tiny tables fit on one or two pages; an index cannot save reads there.\nRow ၄ ခုပဲ ရှိလို့ index က reads မလျှော့နိုင်ပါ။"
  },
  {
    "q": "Is an index always faster?\nIndex က အမြဲ မြန်သလား?",
    "options": ["Yes, always", "No — measure with the plan and IO", "Only for DELETE"],
    "answer": 1,
    "why": "Indexes also cost storage and slow down data changes. Measure first.\nမဟုတ်ပါ။ Plan နှင့် IO ကို တိုင်းတာပါ။"
  }
]
```
