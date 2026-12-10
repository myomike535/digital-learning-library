## What you will learn

- Create tables with `CREATE TABLE`
- Data types: `int`, `decimal`, `nvarchar`, `date`
- Why we need a **primary key** and a **foreign key**
- Add sample rows with `INSERT INTO`

`CREATE TABLE` နဲ့ Table ဆောက်နည်း၊ Data types၊ Primary Key / Foreign Key ဘာကြောင့် လိုသလဲ နဲ့ `INSERT INTO` နဲ့ data ထည့်နည်းကို လေ့လာပါမယ်။

## Primary key and foreign key

A **primary key** identifies every row in a table uniquely. A **foreign key** keeps the link between tables correct.

Table တစ်ခုတွင် **Primary Key** က Row တစ်ခုချင်းစီကို သီးသန့်သတ်မှတ်ပေးသည်။ **Foreign Key** က Table များအကြား ဆက်နွယ်မှုကို ထိန်းသိမ်းပေးသည်။

This course uses two tables:

| Table | Stores | Keys |
|---|---|---|
| `LabCustomers` (1) | One row per customer | `CustomerID` = primary key |
| `LabOrders` (many) | One row per order | `OrderID` = primary key, `CustomerID` = foreign key |

`LabCustomers (1) → CustomerID → LabOrders (many)`: one customer can have **many** orders, and every order points to its customer through `CustomerID`.

Customer **တစ်ယောက်** မှာ order **အများကြီး** ရှိနိုင်ပါတယ်။ Order တိုင်းက `CustomerID` နဲ့ ဘယ် customer ရဲ့ order လဲ ချိတ်ထားပါတယ်။

## Practical 01 — CREATE + INSERT

This script creates both tables and adds the sample data that every later lesson uses.

ဒီ script က Table ၂ ခု ဆောက်ပြီး sample data ထည့်ပါတယ်။ နောက် lesson တွေ အားလုံး ဒီ data ကို သုံးမှာပါ။

```sql
CREATE TABLE dbo.LabCustomers (
    CustomerID int PRIMARY KEY,
    CustomerName nvarchar(80) NOT NULL,
    City nvarchar(40) NULL
);
CREATE TABLE dbo.LabOrders (
    OrderID int PRIMARY KEY,
    CustomerID int NOT NULL REFERENCES dbo.LabCustomers(CustomerID),
    OrderDate date NOT NULL,
    Amount decimal(10,2) NOT NULL CHECK (Amount >= 0)
);
INSERT INTO dbo.LabCustomers VALUES
(1, N'Aung', N'Yangon'), (2, N'Su', N'Mandalay'),
(3, N'Myo', N'Yangon'), (4, N'May', NULL);
INSERT INTO dbo.LabOrders VALUES
(101, 1, '20260105', 12000), (102, 2, '20260107', 8000),
(103, 1, '20260109', 15000), (104, 3, '20260110', 5000);
```

| Part of the script | Meaning | အဓိပ္ပာယ် |
|---|---|---|
| `PRIMARY KEY` | Each `CustomerID` / `OrderID` value can be used by one row only | တန်ဖိုး တစ်ခုကို Row တစ်ကြောင်းပဲ သုံးခွင့်ရှိ (ထပ်လို့ မရ) |
| `NOT NULL` / `NULL` | A value is required / may be empty | တန်ဖိုး မဖြစ်မနေ ထည့်ရ / ချန်ထားလို့ရ |
| `REFERENCES …` | The **foreign key**: no order for a customer that doesn't exist | မရှိတဲ့ customer အတွက် order ထည့်လို့ မရ |
| `CHECK (Amount >= 0)` | Amount can't be negative | Amount အနုတ်ကိန်း မဖြစ်ရ |
| `N'Aung'` | `N` marks a Unicode string — needed for Myanmar names | `N` က Unicode စာသားလို့ ပြတာ — မြန်မာ နာမည်အတွက် အရေးကြီး |
| `'20260105'` | A date written as `YYYYMMDD` (5 Jan 2026) | ရက်စွဲကို `YYYYMMDD` ပုံစံ ရေးထားတာ |

## Data types

| Data type | Used for | အသုံး | Example in the script |
|---|---|---|---|
| `int` / `decimal` | Whole numbers and exact decimals | ကိန်းပြည့်နှင့် တိကျသော ဒသမကိန်းများ | `CustomerID int`, `Amount decimal(10,2)` |
| `nvarchar` / `date` | Unicode text and dates | Unicode စာသားနှင့် ရက်စွဲများ | `CustomerName nvarchar(80)`, `OrderDate date` |

`decimal(10,2)` holds up to 10 digits with 2 after the decimal point — a good fit for money.

`decimal(10,2)` ဆိုတာ ဂဏန်း စုစုပေါင်း 10 လုံးအထိ၊ ဒသမနောက် 2 လုံး — ငွေပမာဏအတွက် သင့်တော်ပါတယ်။

## The data you get

`SELECT * FROM dbo.LabOrders;` returns:

| OrderID | CustomerID | OrderDate | Amount |
|---|---|---|---|
| 101 | 1 | 2026-01-05 | 12000.00 |
| 102 | 2 | 2026-01-07 | 8000.00 |
| 103 | 1 | 2026-01-09 | 15000.00 |
| 104 | 3 | 2026-01-10 | 5000.00 |

Notice: Aung (`CustomerID` 1) has two orders and May (4) has none yet — later lessons use exactly this.

Aung မှာ order ၂ ခု ရှိပြီး May မှာ order မရှိသေးတာ သတိထားမိပါလား — နောက် lesson တွေမှာ ဒီအချက်တွေကို ပြန်သုံးပါမယ်။

> [!MISTAKE] Common mistake — breaking a key or a check
> An order for a customer that doesn't exist (`CustomerID = 9`) is stopped by the foreign key:
>
> ```sql
> INSERT INTO dbo.LabOrders VALUES (105, 9, '20260111', 3000);
> -- Msg 547: The INSERT statement conflicted with the FOREIGN KEY constraint ...
> ```
>
> An `Amount` of `-500` fails the same way (Msg 547, `CHECK` constraint). The error is good news: the database is protecting your data.
>
> မရှိတဲ့ customer အတွက် order ထည့်ရင် Foreign Key က တားပါတယ်။ Amount `-500` ထည့်ရင်လည်း CHECK ကြောင့် Msg 547 ရပါမယ်။ Error ဆိုတာ Data မှားမဝင်အောင် Database က ကာကွယ်ပေးနေတာပါ။

> [!TRY]
> Run the script **once** in your test database. Don't create the tables again — a second run gives `There is already an object named 'LabCustomers' in the database.` Then check with `SELECT * FROM dbo.LabCustomers;` that you have 4 rows.
>
> Test Database အသစ်တွင် Script ကို တစ်ကြိမ် Run ပါ။ Table ရှိပြီးသားဆိုလျှင် ပြန်မဖန်တီးပါနှင့်။ ပြီးရင် Row ၄ ကြောင်း ရှိမရှိ စစ်ကြည့်ပါ။

```quiz
[
  {
    "q": "What does a primary key do?\nPrimary Key ရဲ့ အလုပ်က ဘာလဲ?",
    "options": ["Identifies each row uniquely", "Joins two tables together", "Sorts the data"],
    "answer": 0,
    "why": "A primary key value can belong to one row only, so every row can be told apart.\nPrimary Key တန်ဖိုး တစ်ခုကို Row တစ်ကြောင်းပဲ သုံးလို့ရပါတယ်။"
  },
  {
    "q": "LabOrders.CustomerID REFERENCES LabCustomers. What is it?\nLabOrders.CustomerID က LabCustomers ကို REFERENCES လုပ်ထားတယ်။ ဒါဘာလဲ?",
    "options": ["A primary key", "A foreign key", "A CHECK constraint"],
    "answer": 1,
    "why": "A foreign key keeps the link between tables and blocks orders for unknown customers.\nForeign Key က Table များအကြား ဆက်နွယ်မှုကို ထိန်းသိမ်းပေးပါတယ်။"
  },
  {
    "q": "Which type should store Myanmar names?\nမြန်မာ နာမည်တွေ သိမ်းဖို့ ဘယ် data type သုံးသင့်သလဲ?",
    "options": ["int", "date", "nvarchar with N'...'"],
    "answer": 2,
    "why": "nvarchar stores Unicode text; the N prefix marks a Unicode string.\nnvarchar က Unicode စာသား သိမ်းနိုင်ပြီး N က Unicode string လို့ ပြပါတယ်။"
  },
  {
    "q": "What happens with INSERT INTO dbo.LabOrders VALUES (106, 1, '20260112', -500); ?\nဒီ INSERT ကို run ရင် ဘာဖြစ်မလဲ?",
    "options": ["The row is added", "Error — CHECK (Amount >= 0) blocks it", "Amount becomes 0 automatically"],
    "answer": 1,
    "why": "The CHECK constraint rejects negative amounts (Msg 547).\nCHECK constraint က အနုတ်ကိန်းကို လက်မခံလို့ Msg 547 ရပါတယ်။"
  }
]
```
