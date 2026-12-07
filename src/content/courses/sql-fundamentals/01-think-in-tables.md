## ဒီ lesson မှာ သင်ယူရမယ့်အရာ

- **Database**, **Table**, **SQL**, **SQL Server** — အခြေခံ စကားလုံး ၄ ခု
- Data ကို "Table အနေနဲ့ တွေးတတ်ခြင်း" (Think in tables)
- Course တစ်ခုလုံးရဲ့ lesson ၁၀ ခု roadmap
- လေ့ကျင့်ဖို့ ပြင်ဆင်ရမယ့် tools များ

## Think in tables. Ask better questions.

SQL ကို စသင်တဲ့အခါ အရေးအကြီးဆုံးက **Data ကို Table အနေနဲ့ မြင်တတ်ဖို့** ပါ။ Database ကို နားလည်ပြီး SQL ဖြင့် အချက်အလက်များကို **ရှာဖွေ၊ စစ်ထုတ်၊ ပြင်ဆင်** တတ်ဖို့က ဒီ course ရဲ့ ရည်မှန်းချက်ပါ။

SQL နဲ့ အလုပ်လုပ်တိုင်း ဒီအဆင့် ၄ ဆင့်ကို ဖြတ်သွားပါတယ်:

| အဆင့် | ဘာဖြစ်သလဲ |
|---|---|
| 1. **Database** | Data တွေ သိမ်းထားတဲ့ နေရာ |
| 2. **Table** | Database ထဲမှာ Data ကို Row နဲ့ Column အဖြစ် စီထားတာ |
| 3. **Query** | Table ကို SQL နဲ့ မေးခွန်းမေးတာ |
| 4. **Result** | Query ရဲ့ အဖြေ — Table ပုံစံနဲ့ ပြန်ရတယ် |

## အခြေခံ စကားလုံး ၄ ခု

**Database** — အချက်အလက်များကို စနစ်တကျ စုစည်းထားသော နေရာ။

**Table** — Row နှင့် Column များဖြင့် Data သိမ်းဆည်းသည်။ ဥပမာ — ဒီ course မှာ သုံးမယ့် `LabCustomers` table:

| CustomerID | CustomerName | City |
|---|---|---|
| 1 | Aung | Yangon |
| 2 | Su | Mandalay |
| 3 | Myo | Yangon |
| 4 | May | NULL |

- **Row** တစ်ကြောင်း = customer တစ်ယောက် (ဥပမာ `1, Aung, Yangon`)
- **Column** တစ်ခု = customer တိုင်းမှာ ရှိတဲ့ အချက်အလက် တစ်မျိုး (ဥပမာ `City`)
- `NULL` = တန်ဖိုး မသိသေး / မရှိသေး (May ရဲ့ City)

**SQL** — Database ကို မေးမြန်း၊ ပြင်ဆင်ရန် သုံးသော Language။

**SQL Server** — Microsoft ၏ Relational Database Management System ဖြစ်သည်။ ဒီ course ရဲ့ script တွေအားလုံးကို SQL Server (T-SQL) နဲ့ ရေးထားပါတယ်။

## Your 10-lesson roadmap

| Lessons | အပိုင်း | ပါဝင်တဲ့ အကြောင်းအရာ |
|---|---|---|
| 01–03 | **Foundations** | Database, Tables, SELECT, WHERE |
| 04–06 | **Query skills** | Sorting, Aggregate Functions, JOIN |
| 07–08 | **Intermediate** | Subquery, CTE, INSERT / UPDATE / DELETE |
| 09–10 | **Practical** | Indexes, Performance, Mini Project |

Lesson တိုင်းမှာ **Practical script** တစ်ခု၊ **Expected result** နဲ့ **Try it** လေ့ကျင့်ခန်း ပါပါတယ်။ Script ကို ကိုယ်တိုင် run ကြည့်ပြီး ရလဒ် တူမတူ စစ်ကြည့်ပါ။

## Get started — ပြင်ဆင်ရမယ့်အရာ

SQL Server နှင့် **SSMS** (SQL Server Management Studio) (သို့) သင့်တော်သော SQL Client တစ်ခု အသုံးပြုပါ။ သီးသန့် **Test Database** ထဲတွင် လေ့ကျင့်ပါ။

Test database အသစ်တစ်ခု ဖန်တီးပြီး အဲဒီထဲကို ပြောင်းဖို့:

```sql
CREATE DATABASE LabDB;
GO
USE LabDB;
```

> [!REMEMBER]
> အလုပ်က **Production database** ပေါ်မှာ မလေ့ကျင့်ပါနဲ့။ Lesson တွေမှာ Table ဆောက်တာ၊ Data ပြင်တာ၊ ဖျက်တာတွေ ပါလာမှာမို့ သီးသန့် Test Database ထဲမှာပဲ run ပါ။

> [!TRY]
> SSMS ကို ဖွင့်ပြီး SQL Server ကို connect လုပ်ပါ။ အပေါ်က script နဲ့ `LabDB` ကို ဖန်တီးပြီး Object Explorer ထဲမှာ database အသစ် ပေါ်လာတာ စစ်ကြည့်ပါ (မပေါ်သေးရင် **Databases** ကို right-click → **Refresh**)။ နောက် lesson မှာ အဲဒီထဲမှာ Table တွေ ဆောက်ပါမယ်။

```quiz
[
  {
    "q": "Table ထဲမှာ Data ကို ဘယ်လို သိမ်းဆည်းသလဲ?",
    "options": ["Row နှင့် Column များဖြင့်", "File နှင့် Folder များဖြင့်", "Page နှင့် Line များဖြင့်"],
    "answer": 0,
    "why": "Table ဟာ Row (record တစ်ခုစီ) နဲ့ Column (အချက်အလက် အမျိုးအစား) တွေနဲ့ Data သိမ်းပါတယ်။"
  },
  {
    "q": "SQL ဆိုတာ ဘာလဲ?",
    "options": ["Microsoft ရဲ့ Database server", "Database ကို မေးမြန်း၊ ပြင်ဆင်ရန် သုံးသော Language", "Data သိမ်းတဲ့ Table တစ်ခု"],
    "answer": 1,
    "why": "SQL က Language ပါ။ Microsoft ရဲ့ Relational Database Management System က SQL Server ပါ။"
  },
  {
    "q": "LabCustomers table မှာ May ရဲ့ City က NULL ဖြစ်နေတယ်။ ဘာကို ဆိုလိုသလဲ?",
    "options": ["City က 'NULL' ဆိုတဲ့ မြို့", "City တန်ဖိုး မသိသေး / မရှိသေး", "Row ကို ဖျက်ထားပြီ"],
    "answer": 1,
    "why": "NULL ဆိုတာ စာသား 'NULL' မဟုတ်ပါ — တန်ဖိုး မရှိခြင်းကို ပြတာပါ။"
  },
  {
    "q": "ဒီ course ရဲ့ script တွေကို ဘယ်မှာ run သင့်သလဲ?",
    "options": ["အလုပ်က Production database", "သီးသန့် Test Database", "ဘယ် database မှာမဆို ရတယ်"],
    "answer": 1,
    "why": "Table ဆောက်၊ Data ပြင်၊ ဖျက်တာတွေ ပါလို့ သီးသန့် Test Database ထဲမှာပဲ လေ့ကျင့်ရပါမယ်။"
  }
]
```
