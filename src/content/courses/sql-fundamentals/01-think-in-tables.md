## What you will learn

- The four basic words: **Database**, **Table**, **SQL**, **SQL Server**
- How to "think in tables"
- The 10-lesson roadmap of this course
- What to install before you start

ဒီ lesson မှာ အခြေခံ စကားလုံး ၄ ခု၊ Data ကို Table အနေနဲ့ တွေးတတ်ခြင်း၊ lesson ၁၀ ခု roadmap နဲ့ စတင်ရန် ပြင်ဆင်ရမယ့် tools တွေကို လေ့လာပါမယ်။

## Think in tables. Ask better questions.

The most important habit when learning SQL is to **see data as tables**. The goal of this course: understand databases, then use SQL to **find, filter and change** data.

Database ကို နားလည်ပြီး SQL ဖြင့် အချက်အလက်များ **ရှာဖွေ၊ စစ်ထုတ်၊ ပြင်ဆင်** တတ်ရန် — ဒါက ဒီ course ရဲ့ ရည်မှန်းချက်ပါ။ SQL စသင်တဲ့အခါ Data ကို Table အနေနဲ့ မြင်တတ်ဖို့ အရေးအကြီးဆုံးပါ။

Every time you work with SQL you pass through four steps:

| Step | What happens | ဘာဖြစ်သလဲ |
|---|---|---|
| 1. **Database** | The place where data is stored | Data တွေ သိမ်းထားတဲ့ နေရာ |
| 2. **Table** | Data arranged in rows and columns | Data ကို Row နဲ့ Column အဖြစ် စီထားတာ |
| 3. **Query** | You ask the table a question in SQL | Table ကို SQL နဲ့ မေးခွန်းမေးတာ |
| 4. **Result** | The answer — again as a table | Query ရဲ့ အဖြေ — Table ပုံစံနဲ့ ပြန်ရတယ် |

## The four basic words

| Word | Meaning | အဓိပ္ပာယ် |
|---|---|---|
| **Database** | An organised place that stores information | အချက်အလက်များကို စနစ်တကျ စုစည်းထားသော နေရာ |
| **Table** | Stores data in rows and columns | Row နှင့် Column များဖြင့် Data သိမ်းဆည်းသည် |
| **SQL** | The language used to query and change a database | Database ကို မေးမြန်း၊ ပြင်ဆင်ရန် သုံးသော Language |
| **SQL Server** | Microsoft's Relational Database Management System | Microsoft ၏ Relational Database Management System |

Example — the `LabCustomers` table used throughout this course:

| CustomerID | CustomerName | City |
|---|---|---|
| 1 | Aung | Yangon |
| 2 | Su | Mandalay |
| 3 | Myo | Yangon |
| 4 | May | NULL |

- A **row** is one customer, e.g. `1, Aung, Yangon`.
- A **column** is one kind of information every customer has, e.g. `City`.
- `NULL` means the value is unknown or missing (May's city).

Row တစ်ကြောင်း = customer တစ်ယောက်၊ Column တစ်ခု = customer တိုင်းမှာ ရှိတဲ့ အချက်အလက် တစ်မျိုး ဖြစ်ပါတယ်။ `NULL` ဆိုတာ တန်ဖိုး မသိသေး / မရှိသေး ဖြစ်ကြောင်း ပြတာပါ။

All scripts in this course are written for **SQL Server (T-SQL)**.

ဒီ course ရဲ့ script တွေအားလုံးကို SQL Server (T-SQL) နဲ့ ရေးထားပါတယ်။

## Your 10-lesson roadmap

| Lessons | Part | Topics |
|---|---|---|
| 01–03 | **Foundations** | Database, Tables, SELECT, WHERE |
| 04–06 | **Query skills** | Sorting, Aggregate Functions, JOIN |
| 07–08 | **Intermediate** | Subquery, CTE, INSERT / UPDATE / DELETE |
| 09–10 | **Practical** | Indexes, Performance, Mini Project |

Every lesson has a **practical script**, the **expected result** and a **Try it** exercise. Run the script yourself and check that you get the same result.

Lesson တိုင်းမှာ Practical script၊ Expected result နဲ့ Try it လေ့ကျင့်ခန်း ပါပါတယ်။ Script ကို ကိုယ်တိုင် run ပြီး ရလဒ် တူမတူ စစ်ကြည့်ပါ။

## Get started

Use SQL Server with **SSMS** (SQL Server Management Studio) or another SQL client, and practise in a separate **test database**.

SQL Server နှင့် SSMS (သို့) သင့်တော်သော SQL Client တစ်ခု အသုံးပြုပါ။ သီးသန့် Test Database ထဲတွင် လေ့ကျင့်ပါ။

Create a test database and switch to it:

```sql
CREATE DATABASE LabDB;
GO
USE LabDB;
```

> [!REMEMBER]
> Never practise on a **production database** at work. The lessons create tables and change and delete data — use a separate test database only.
>
> အလုပ်က Production database ပေါ်မှာ မလေ့ကျင့်ပါနဲ့။ Table ဆောက်တာ၊ Data ပြင်တာ၊ ဖျက်တာတွေ ပါလာမှာမို့ သီးသန့် Test Database ထဲမှာပဲ run ပါ။

> [!TRY]
> Open SSMS, connect to SQL Server, run the script above, and check that `LabDB` appears in Object Explorer (right-click **Databases** → **Refresh** if it doesn't). Next lesson we create the tables inside it.
>
> SSMS ကို ဖွင့်ပြီး script ကို run ပါ။ Object Explorer ထဲမှာ `LabDB` ပေါ်လာတာ စစ်ကြည့်ပါ (မပေါ်ရင် **Databases** ကို right-click → **Refresh**)။

```quiz
[
  {
    "q": "How does a table store data?\nTable ထဲမှာ Data ကို ဘယ်လို သိမ်းဆည်းသလဲ?",
    "options": ["In rows and columns", "In files and folders", "In pages and lines"],
    "answer": 0,
    "why": "A table stores data in rows (one record each) and columns (one kind of information).\nTable ဟာ Row နဲ့ Column တွေနဲ့ Data သိမ်းပါတယ်။"
  },
  {
    "q": "What is SQL?\nSQL ဆိုတာ ဘာလဲ?",
    "options": ["Microsoft's database server", "The language used to query and change a database", "A table that stores data"],
    "answer": 1,
    "why": "SQL is a language. Microsoft's database system is SQL Server.\nSQL က Language ပါ။ Microsoft ရဲ့ RDBMS က SQL Server ပါ။"
  },
  {
    "q": "May's City is NULL. What does that mean?\nMay ရဲ့ City က NULL ဖြစ်နေတယ်။ ဘာကို ဆိုလိုသလဲ?",
    "options": ["A city called 'NULL'", "The value is unknown or missing", "The row was deleted"],
    "answer": 1,
    "why": "NULL is not the text 'NULL' — it means there is no value.\nNULL ဆိုတာ စာသား 'NULL' မဟုတ်ပါ — တန်ဖိုး မရှိခြင်းကို ပြတာပါ။"
  },
  {
    "q": "Where should you run this course's scripts?\nဒီ course ရဲ့ script တွေကို ဘယ်မှာ run သင့်သလဲ?",
    "options": ["The production database at work", "A separate test database", "Any database is fine"],
    "answer": 1,
    "why": "The lessons create, change and delete data, so use a separate test database.\nData ဆောက်၊ ပြင်၊ ဖျက်တာတွေ ပါလို့ Test Database မှာပဲ လေ့ကျင့်ပါ။"
  }
]
```
