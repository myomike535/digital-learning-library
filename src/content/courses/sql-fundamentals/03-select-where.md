## What you will learn

- Choose the **columns** you need with `SELECT`
- Keep only the **rows** you need with `WHERE`
- Comparison operators `=`, `>=`, `<>` and combining conditions with `AND` / `OR`

SELECT ဖြင့် လိုအပ်သော Column များကို ရွေးပါ။ WHERE ဖြင့် သတ်မှတ်ချက်နှင့် ကိုက်ညီသော Row များကို စစ်ထုတ်ပါ။

## Retrieve only the data you need

`SELECT` picks **columns** (what you want to see). `WHERE` picks **rows** (which records). Reading all data and searching by eye doesn't scale — let the database do the filtering.

`SELECT` က Column (ဘာကို ကြည့်ချင်လဲ) ကို ရွေးပြီး `WHERE` က Row (ဘယ် record တွေလဲ) ကို ရွေးပါတယ်။ Data အားလုံးကို ဖတ်ပြီး မျက်စိနဲ့ ရှာမနေပါနဲ့ — Database ကိုပဲ စစ်ထုတ်ခိုင်းပါ။

Sample table — `LabCustomers`:

| CustomerID | CustomerName | City |
|---|---|---|
| 1 | Aung | Yangon |
| 2 | Su | Mandalay |
| 3 | Myo | Yangon |
| 4 | May | NULL |

## Practical 02 — filter data

```sql
SELECT CustomerName, City
FROM dbo.LabCustomers
WHERE City = N'Yangon';

SELECT OrderID, Amount
FROM dbo.LabOrders
WHERE Amount >= 10000;
```

Expected result — first query (customers in Yangon):

| CustomerName | City |
|---|---|
| Aung | Yangon |
| Myo | Yangon |

Second query (orders of 10,000 or more):

| OrderID | Amount |
|---|---|
| 101 | 12000.00 |
| 103 | 15000.00 |

## Operators

| Operator | Meaning | အဓိပ္ပာယ် |
|---|---|---|
| `=` / `>=` / `<>` | equal / greater than or equal / not equal | တူညီမှု၊ ကြီးခြင်း၊ မတူညီမှုတို့ကို စစ်ရန် |
| `AND` / `OR` | combine several conditions | သတ်မှတ်ချက် အများအပြားကို ပေါင်းစပ်ရန် |

Example: customers in Yangon **and** with an ID above 1 — the result is only `Myo`.

ဥပမာ — Yangon မှာ နေပြီး **နဲ့** CustomerID 1 ထက် ကြီးတဲ့ customer — ရလဒ်က `Myo` တစ်ယောက်တည်းပါ။

```sql
SELECT CustomerName
FROM dbo.LabCustomers
WHERE City = N'Yangon' AND CustomerID > 1;
```

> [!TIP]
> Text values go in quotes with `N` in front (`N'Yangon'`); numbers have no quotes (`10000`).
>
> စာသားကို `N'Yangon'` လို quote နဲ့ ရေးပြီး ဂဏန်းကို quote မပါဘဲ (`10000`) ရေးပါ။

> [!TRY]
> Find the orders with an amount **below 8,000**. Answer: `OrderID 104 (5000)`.
>
> Amount 8000 အောက်ရှိ Order ကို ရှာပါ။ အဖြေ: OrderID 104 (5000)။

```quiz
[
  {
    "q": "Which clause chooses the rows?\nRow တွေကို ရွေးပေးတာ ဘယ် clause လဲ?",
    "options": ["SELECT", "WHERE", "FROM"],
    "answer": 1,
    "why": "SELECT chooses columns, FROM names the table, WHERE filters rows.\nSELECT က Column၊ FROM က Table၊ WHERE က Row ကို စစ်ထုတ်ပါတယ်။"
  },
  {
    "q": "How many rows does WHERE City = N'Yangon' return?\nWHERE City = N'Yangon' က Row ဘယ်နှစ်ကြောင်း ပြန်ပေးမလဲ?",
    "options": ["1", "2", "4"],
    "answer": 1,
    "why": "Aung and Myo live in Yangon.\nAung နဲ့ Myo က Yangon မှာ နေပါတယ်။"
  },
  {
    "q": "Which operator means \"not equal\"?\n\"မတူညီ\" ကို ဘယ် operator နဲ့ ရေးသလဲ?",
    "options": ["<>", ">=", "="],
    "answer": 0,
    "why": "In SQL, <> means not equal.\nSQL မှာ <> က မတူညီခြင်း ဖြစ်ပါတယ်။"
  },
  {
    "q": "Which query finds orders under 8,000?\nAmount 8000 အောက် order ကို ဘယ် query နဲ့ ရှာမလဲ?",
    "options": ["WHERE Amount > 8000", "WHERE Amount < 8000", "WHERE Amount = 8000"],
    "answer": 1,
    "why": "< means \"less than\"; only order 104 (5000) matches.\n< က ငယ်သည် ဖြစ်ပြီး order 104 တစ်ခုပဲ ကိုက်ညီပါတယ်။"
  }
]
```
