## The idea

**CROSS JOIN** pairs **every row** of one table with **every row** of the other. No `ON` clause is needed.

Table နှစ်ခုက Row တိုင်းကို အခြား Table က Row တိုင်းနဲ့ တွဲပေးပါတယ်။ `ON` clause မလိုပါ။

## SQL example

```sql
SELECT c.name, p.name AS product
FROM customers c CROSS JOIN products p
ORDER BY c.id, p.id;
```

| name | product |
|---|---|
| Ana | Book |
| Ana | Pen |
| Ana | Bag |
| Ben | Book |
| Ben | Pen |
| Ben | Bag |
| Cara | Book |
| Cara | Pen |
| Cara | Bag |

3 customers × 3 products = **9 pairs**.

**Key takeaway:** m rows × n rows = m × n pairs.

**အဓိက အချက်:** Row m ခု × Row n ခု = တွဲ m × n ခု။

> [!WARNING]
> Results grow fast: 1,000 × 1,000 rows is already 1,000,000 pairs. Use CROSS JOIN on purpose — for example to build every size/colour combination — never by accident.
>
> ရလဒ် မြန်မြန် ကြီးလာပါတယ် — 1,000 × 1,000 = 1,000,000 ကြောင်း။ ရည်ရွယ်ချက်ရှိမှ သုံးပါ။

> [!TRY]
> Count all customer–product combinations.
>
> Customer–Product တွဲ အားလုံးကို ရေတွက်ပါ။

```sql
SELECT COUNT(*) FROM customers CROSS JOIN products;
-- 9
```

```quiz
[
  {
    "q": "How many rows does 4 customers CROSS JOIN 3 products give?\nCustomer ၄ × Product ၃ ဆိုရင် Row ဘယ်နှစ်ကြောင်းလဲ?",
    "options": ["7", "12", "4"],
    "answer": 1,
    "why": "m × n = 4 × 3 = 12.\n4 × 3 = 12။"
  },
  {
    "q": "Does CROSS JOIN need an ON clause?\nCROSS JOIN မှာ ON လိုသလား?",
    "options": ["Yes", "No"],
    "answer": 1,
    "why": "It pairs every row with every row, so there is nothing to match on.\nRow အားလုံးကို တွဲလို့ ON မလိုပါ။"
  },
  {
    "q": "When is CROSS JOIN useful?\nCROSS JOIN ကို ဘယ်အချိန် သုံးသင့်သလဲ?",
    "options": ["Building all combinations on purpose", "Finding orders without customers", "Speeding up joins"],
    "answer": 0,
    "why": "e.g. every size × colour combination.\nတွဲပေါင်း အားလုံး လိုချင်တဲ့အခါ။"
  }
]
```
