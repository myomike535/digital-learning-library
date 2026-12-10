## The idea

A **SELF JOIN** joins a table **to itself**, using two different **aliases** for two roles — here an employee (`e`) and their manager (`m`).

Table တစ်ခုတည်းကို Alias နှစ်ခု သုံးပြီး Employee နဲ့ Manager လို ဆက်နွယ်မှုကို ရှာနိုင်ပါတယ်။

Reporting line in the sample data: **Priya** manages **Tom** and **Zoe**; **Tom** manages **Sam**.

Sample data မှာ Priya က Tom နဲ့ Zoe ရဲ့ manager ဖြစ်ပြီး Tom က Sam ရဲ့ manager ဖြစ်ပါတယ်။

## SQL example

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY e.id;
```

| employee | manager |
|---|---|
| Priya | NULL |
| Tom | Priya |
| Zoe | Priya |
| Sam | Tom |

Use **LEFT JOIN** to keep the top-level manager: Priya has no manager, so an INNER JOIN would drop her (only 3 rows).

ထိပ်ဆုံး manager ကို ထားဖို့ LEFT JOIN သုံးပါ — Priya မှာ manager မရှိလို့ INNER JOIN ဆိုရင် ပျောက်သွားပါတယ် (၃ ကြောင်းပဲ ကျန်)။

**Key takeaway:** aliases distinguish two roles of the same table.

**အဓိက အချက်:** Alias တွေက Table တစ်ခုတည်းရဲ့ အခန်းကဏ္ဍ နှစ်ခုကို ခွဲပြတယ်။

> [!TRY]
> List the employees who report directly to Priya.
>
> Priya ဆီ တိုက်ရိုက် report လုပ်သူတွေကို ရှာပါ။

```sql
SELECT e.name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE m.name = 'Priya';
```

| name |
|---|
| Tom |
| Zoe |

```quiz
[
  {
    "q": "Why does a self join need two aliases?\nSelf join မှာ alias နှစ်ခု ဘာကြောင့် လိုသလဲ?",
    "options": ["To tell the two roles apart (employee vs manager)", "To make it faster", "SQL requires two tables"],
    "answer": 0,
    "why": "e and m are the same table in different roles.\nTable တစ်ခုတည်းကို အခန်းကဏ္ဍ နှစ်ခုအဖြစ် သုံးပါတယ်။"
  },
  {
    "q": "With INNER JOIN instead of LEFT JOIN, who disappears?\nLEFT အစား INNER JOIN သုံးရင် ဘယ်သူ ပျောက်မလဲ?",
    "options": ["Sam", "Priya", "Nobody"],
    "answer": 1,
    "why": "Priya's manager_id is NULL, so she has no match.\nPriya မှာ manager မရှိလို့ပါ။"
  },
  {
    "q": "Who reports directly to Priya?\nPriya ဆီ တိုက်ရိုက် report လုပ်သူ ဘယ်သူတွေလဲ?",
    "options": ["Tom and Zoe", "Tom, Zoe and Sam", "Sam only"],
    "answer": 0,
    "why": "Sam reports to Tom, not directly to Priya.\nSam က Tom ဆီ report လုပ်ပါတယ်။"
  }
]
```
