## ဒီ lesson မှာ သင်ယူရမယ့်အရာ

- `CREATE TABLE` နဲ့ Table ဆောက်နည်း
- Data types — `int`, `decimal`, `nvarchar`, `date`
- **Primary Key** နဲ့ **Foreign Key** ဘာကြောင့် လိုသလဲ
- `INSERT INTO` နဲ့ sample data ထည့်နည်း

## Primary Key နဲ့ Foreign Key

Table တစ်ခုတွင် **Primary Key** က Row တစ်ခုချင်းစီကို သီးသန့်သတ်မှတ်ပေးသည်။ **Foreign Key** က Table များအကြား ဆက်နွယ်မှုကို ထိန်းသိမ်းပေးသည်။

ဒီ course မှာ Table ၂ ခု သုံးပါမယ်:

| Table | ဘာသိမ်းသလဲ | Key |
|---|---|---|
| `LabCustomers` (1) | Customer တစ်ယောက်ချင်း | `CustomerID` = Primary Key |
| `LabOrders` (many) | Order တစ်ခုချင်း | `OrderID` = Primary Key၊ `CustomerID` = Foreign Key |

`LabCustomers (1) → CustomerID → LabOrders (many)` — customer **တစ်ယောက်** မှာ order **အများကြီး** ရှိနိုင်ပါတယ်။ Order တိုင်းက `CustomerID` နဲ့ ဘယ် customer ရဲ့ order လဲဆိုတာ ချိတ်ထားပါတယ်။

## Practical 01 — CREATE + INSERT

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

Script ထဲက အဓိက အပိုင်းတွေ:

- `PRIMARY KEY` — `CustomerID` / `OrderID` တန်ဖိုး တစ်ခုကို Row တစ်ကြောင်းပဲ သုံးခွင့်ရှိတယ် (ထပ်လို့ မရ)။
- `NOT NULL` — တန်ဖိုး မဖြစ်မနေ ထည့်ရမယ်။ `City` ကတော့ `NULL` ခွင့်ပြုထားလို့ May ရဲ့ City ကို ချန်ထားလို့ ရတယ်။
- `REFERENCES dbo.LabCustomers(CustomerID)` — ဒါက **Foreign Key** ပါ။ `LabCustomers` မှာ မရှိတဲ့ customer အတွက် order ထည့်လို့ မရတော့ဘူး။
- `CHECK (Amount >= 0)` — Amount အနုတ်ကိန်း မဖြစ်ရ။
- `N'Aung'` — ရှေ့က `N` က Unicode (`nvarchar`) စာသားလို့ ပြတာပါ။ မြန်မာစာ နာမည်တွေ သိမ်းဖို့ အရေးကြီးတယ်။
- `'20260105'` — `date` ကို `YYYYMMDD` ပုံစံနဲ့ ရေးထားတာ (2026 ဇန်နဝါရီ 5)။

## Data types

| Data type | ဘာအတွက်လဲ | ဒီ script ထဲက ဥပမာ |
|---|---|---|
| `int` / `decimal` | ကိန်းပြည့်နှင့် တိကျသော ဒသမကိန်းများ | `CustomerID int`, `Amount decimal(10,2)` |
| `nvarchar` / `date` | Unicode စာသားနှင့် ရက်စွဲများ | `CustomerName nvarchar(80)`, `OrderDate date` |

`decimal(10,2)` ဆိုတာ ဂဏန်း စုစုပေါင်း 10 လုံးအထိ၊ ဒသမနောက် 2 လုံး — ငွေပမာဏအတွက် သင့်တော်ပါတယ်။

## Run ပြီးရင် ရမယ့် Data

`SELECT * FROM dbo.LabOrders;` နဲ့ စစ်ကြည့်ရင်:

| OrderID | CustomerID | OrderDate | Amount |
|---|---|---|---|
| 101 | 1 | 2026-01-05 | 12000.00 |
| 102 | 2 | 2026-01-07 | 8000.00 |
| 103 | 1 | 2026-01-09 | 15000.00 |
| 104 | 3 | 2026-01-10 | 5000.00 |

Aung (`CustomerID` 1) မှာ order ၂ ခု ရှိပြီး May (4) မှာ order မရှိသေးတာ သတိထားမိပါလား — နောက် lesson တွေမှာ ဒီအချက်တွေကို ပြန်သုံးပါမယ်။

> [!MISTAKE] Common mistake — Key နဲ့ Check ကို ချိုးဖောက်ခြင်း
> မရှိတဲ့ customer (`CustomerID = 9`) အတွက် order ထည့်ရင် Foreign Key က တားပါတယ်:
>
> ```sql
> INSERT INTO dbo.LabOrders VALUES (105, 9, '20260111', 3000);
> -- Msg 547: The INSERT statement conflicted with the FOREIGN KEY constraint ...
> ```
>
> `Amount` ကို `-500` ထည့်ရင်လည်း `CHECK` constraint ကြောင့် Msg 547 error ပဲ ရပါမယ်။ Error ဆိုတာ ဆိုးတာ မဟုတ်ပါ — Data မှားမဝင်အောင် Database က ကာကွယ်ပေးနေတာပါ။

> [!TRY]
> Test Database အသစ်တွင် Script ကို **တစ်ကြိမ်** Run ပါ။ Table ရှိပြီးသားဆိုလျှင် ပြန်မဖန်တီးပါနှင့် — ထပ် run ရင် `There is already an object named 'LabCustomers' in the database.` error ရပါမယ်။ ပြီးရင် `SELECT * FROM dbo.LabCustomers;` နဲ့ Row ၄ ကြောင်း ရှိမရှိ စစ်ကြည့်ပါ။

```quiz
[
  {
    "q": "Primary Key ရဲ့ အလုပ်က ဘာလဲ?",
    "options": ["Row တစ်ခုချင်းစီကို သီးသန့် သတ်မှတ်ပေးတယ်", "Table နှစ်ခုကို ပေါင်းပေးတယ်", "Data ကို အစဉ်လိုက် စီပေးတယ်"],
    "answer": 0,
    "why": "Primary Key တန်ဖိုး တစ်ခုကို Row တစ်ကြောင်းပဲ သုံးလို့ရလို့ Row တိုင်းကို သီးသန့် ခွဲခြားနိုင်ပါတယ်။"
  },
  {
    "q": "LabOrders.CustomerID က LabCustomers ကို REFERENCES လုပ်ထားတယ်။ ဒါဘာလဲ?",
    "options": ["Primary Key", "Foreign Key", "CHECK constraint"],
    "answer": 1,
    "why": "Foreign Key က Table များအကြား ဆက်နွယ်မှုကို ထိန်းသိမ်းပေးပြီး မရှိတဲ့ customer အတွက် order ထည့်ခြင်းကို တားပါတယ်။"
  },
  {
    "q": "မြန်မာစာ နာမည်တွေ သိမ်းဖို့ ဘယ် data type နဲ့ ရေးသင့်သလဲ?",
    "options": ["int", "date", "nvarchar + N'...'"],
    "answer": 2,
    "why": "nvarchar က Unicode စာသား သိမ်းနိုင်ပြီး string ရှေ့က N က Unicode string လို့ ပြပါတယ်။"
  },
  {
    "q": "INSERT INTO dbo.LabOrders VALUES (106, 1, '20260112', -500); ကို run ရင် ဘာဖြစ်မလဲ?",
    "options": ["အောင်မြင်စွာ ထည့်သွားမယ်", "CHECK (Amount >= 0) ကြောင့် error ရမယ်", "Amount ကို 0 အဖြစ် အလိုအလျောက် ပြောင်းမယ်"],
    "answer": 1,
    "why": "CHECK constraint က Amount အနုတ်ကိန်းကို လက်မခံလို့ Msg 547 error ရပါတယ်။"
  }
]
```
