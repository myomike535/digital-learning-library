## What you will learn

- Change data with the DML statements `INSERT`, `UPDATE`, `DELETE`
- Practise safely inside a **transaction**
- Undo everything with `ROLLBACK`

Data ပြောင်းလဲမှုများကို DML Statements ဖြင့် လုပ်ဆောင်နိုင်သည်။ Transaction အတွင်း လေ့ကျင့်ခြင်းက ပြောင်းလဲမှုကို ပြန်ဖျက်နိုင်စေသည်။

## Four statements

| Statement | Does | လုပ်ဆောင်ချက် |
|---|---|---|
| `INSERT` | Adds a new row | Row အသစ် ထည့်ရန် |
| `UPDATE` | Changes existing rows | ရှိပြီးသား Row ပြင်ရန် |
| `DELETE` | Removes the chosen rows | သတ်မှတ်ထားသော Row ဖျက်ရန် |
| `ROLLBACK` | Undoes the changes made inside the transaction | Transaction အတွင်း ပြောင်းလဲမှု ပြန်ဖျက်ရန် |

## Practical 07 — safe DML exercise

The flow is **BEGIN → DML changes → ROLLBACK**: start a transaction, make the changes, look at them, then undo them all.

**BEGIN → DML changes → ROLLBACK** — transaction စ၊ data ပြင်၊ ကြည့်ပြီး အားလုံးကို ပြန်ဖျက်ပါတယ်။

```sql
BEGIN TRANSACTION;
INSERT INTO dbo.LabCustomers VALUES (5, N'Ko', N'Bago');
UPDATE dbo.LabCustomers SET City = N'Yangon'
WHERE CustomerID = 5;
DELETE FROM dbo.LabCustomers WHERE CustomerID = 5;
SELECT * FROM dbo.LabCustomers;
ROLLBACK TRANSACTION;
```

What happens, step by step:

1. `INSERT` adds Ko from Bago as customer 5.
2. `UPDATE` moves customer 5 to Yangon — at this point a `SELECT` would show `5, Ko, Yangon`.
3. `DELETE` removes customer 5 again, so the `SELECT` shows the original 4 customers.
4. `ROLLBACK` cancels everything since `BEGIN TRANSACTION` — the table is exactly as before.

INSERT က customer 5 ကို ထည့်၊ UPDATE က Yangon ပြောင်း၊ DELETE က ပြန်ဖျက်ပြီး ROLLBACK က BEGIN ကစပြီး ပြောင်းလဲမှု အားလုံးကို ပယ်ဖျက်ပါတယ်။

> [!WARNING]
> Before an `UPDATE` or `DELETE`, run a `SELECT` with the **same `WHERE`** to see which rows will change. Without a `WHERE`, **every row** is affected. Never experiment on a production database.
>
> UPDATE / DELETE မလုပ်မီ တူညီသော WHERE ဖြင့် SELECT စစ်ပါ။ WHERE မပါလျှင် Row အားလုံးကို ထိခိုက်နိုင်သည်။ Production Database တွင် မစမ်းပါနှင့်။

```sql
-- 1. Check first
SELECT * FROM dbo.LabCustomers WHERE CustomerID = 5;
-- 2. Then change, using the same WHERE
UPDATE dbo.LabCustomers SET City = N'Yangon' WHERE CustomerID = 5;
```

> [!TRY]
> After the `INSERT`, run `SELECT * FROM dbo.LabCustomers WHERE CustomerID = 5;` to see Ko. After the `ROLLBACK`, run it again — it returns no rows.
>
> INSERT ပြီးနောက် CustomerID = 5 ကို SELECT ဖြင့် ကြည့်ပါ။ ROLLBACK ပြီးနောက် ပြန်စစ်ပါ။

```quiz
[
  {
    "q": "Which statement changes existing rows?\nရှိပြီးသား Row ကို ပြင်တာ ဘယ် statement လဲ?",
    "options": ["INSERT", "UPDATE", "DELETE"],
    "answer": 1,
    "why": "UPDATE changes rows that already exist.\nUPDATE က ရှိပြီးသား Row ကို ပြင်ပါတယ်။"
  },
  {
    "q": "After ROLLBACK, does customer 5 (Ko) exist?\nROLLBACK ပြီးရင် customer 5 (Ko) ရှိနေသေးလား?",
    "options": ["Yes, with City = Yangon", "Yes, with City = Bago", "No — everything since BEGIN is undone"],
    "answer": 2,
    "why": "ROLLBACK undoes all changes made inside the transaction.\nROLLBACK က transaction အတွင်း ပြောင်းလဲမှု အားလုံးကို ပယ်ဖျက်ပါတယ်။"
  },
  {
    "q": "What does DELETE FROM dbo.LabCustomers; (no WHERE) do?\nWHERE မပါတဲ့ DELETE က ဘာလုပ်မလဲ?",
    "options": ["Deletes nothing", "Deletes the first row", "Tries to delete every row"],
    "answer": 2,
    "why": "Without WHERE, every row is targeted — always check with SELECT first.\nWHERE မပါရင် Row အားလုံးကို ထိခိုက်ပါတယ်။"
  },
  {
    "q": "What should you run before an UPDATE or DELETE?\nUPDATE / DELETE မလုပ်ခင် ဘာ run သင့်သလဲ?",
    "options": ["A SELECT with the same WHERE", "DROP TABLE", "Nothing"],
    "answer": 0,
    "why": "The SELECT shows exactly which rows will change.\nSELECT က ဘယ် Row တွေ ပြောင်းမလဲ ကြိုပြပေးပါတယ်။"
  }
]
```
