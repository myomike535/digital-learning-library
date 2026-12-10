## The idea

**LEFT JOIN** keeps **every row of the left table**, plus its matches. When there is no match, the right-side columns are `NULL`.

ဘယ်ဘက် Table က Customer အားလုံး ပါဝင်ပါတယ်။ ကိုက်ညီတဲ့ Order မရှိရင် ညာဘက် Column တွေ NULL ဖြစ်ပါတယ်။

## SQL example

```sql
SELECT c.name, o.order_id
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
ORDER BY c.id, o.order_id;
```

| name | order_id |
|---|---|
| Ana | 101 |
| Ana | 102 |
| Ben | 103 |
| Cara | NULL |

A left row with several matches still produces several output rows (Ana → 2 rows). Cara stays even though she has no order.

Match အများ ရှိတဲ့ ဘယ်ဘက် Row က Row အများ ထွက်ပါတယ် (Ana → ၂ ကြောင်း)။ Order မရှိတဲ့ Cara လည်း ကျန်ပါတယ်။

**Key takeaway:** Cara stays; her `order_id` is `NULL`.

**အဓိက အချက်:** Cara ကျန်ပြီး `order_id` က `NULL` ဖြစ်တယ်။

> [!TRY]
> Find all customers, including those without orders. Solution: the query above — **4 rows**.
>
> Order မရှိသူ အပါအဝင် Customer အားလုံးကို ရှာပါ။

```quiz
[
  {
    "q": "How many rows does the LEFT JOIN return?\nLEFT JOIN က Row ဘယ်နှစ်ကြောင်း ပြန်ပေးမလဲ?",
    "options": ["3", "4", "5"],
    "answer": 1,
    "why": "3 matched rows + Cara with NULL.\nကိုက်ညီတဲ့ ၃ ကြောင်း + Cara။"
  },
  {
    "q": "What is Cara's order_id?\nCara ရဲ့ order_id က ဘာလဲ?",
    "options": ["0", "NULL", "103"],
    "answer": 1,
    "why": "No match → right-side columns are NULL.\nကိုက်ညီမှု မရှိရင် NULL ဖြစ်ပါတယ်။"
  },
  {
    "q": "Are orders 104 and 105 in this result?\nOrder 104 နဲ့ 105 ပါသလား?",
    "options": ["Yes", "No — they are not matched to a left-side customer"],
    "answer": 1,
    "why": "LEFT JOIN keeps all customers, not all orders.\nCustomer အားလုံးကို ထားတာ ဖြစ်ပြီး Order အားလုံး မဟုတ်ပါ။"
  }
]
```
