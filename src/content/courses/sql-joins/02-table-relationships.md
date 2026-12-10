## The idea

A **primary key** identifies one row; a **foreign key** references the key of a row in another table. `orders.customer_id` points to `customers.id` — one customer → many orders.

Primary Key က Row တစ်ခုကို ခွဲခြားသတ်မှတ်ပါတယ်။ Foreign Key က တခြား Table ရဲ့ Key ကို ညွှန်းပါတယ်။

## SQL example

```sql
SELECT id, name FROM customers ORDER BY id;
```

| id | name |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 3 | Cara |

**Key takeaway:** one customer → many orders.

**အဓိက အချက်:** Customer တစ်ယောက် → Order အများ။

> [!NOTE]
> The demo **deliberately** has an orphan (104 → customer 9) and a NULL reference (105). A proper foreign key constraint would reject the orphan.
>
> Demo မှာ orphan နဲ့ NULL reference ကို ရည်ရွယ်ချက်ရှိရှိ ထည့်ထားတာပါ။ Foreign key constraint အမှန် ရှိရင် orphan ကို လက်မခံပါဘူး။

> [!TRY]
> Find orders whose customer reference is missing or invalid.
>
> Customer reference ပျောက်နေတဲ့ (သို့) မမှန်တဲ့ Order တွေကို ရှာပါ။

```sql
SELECT * FROM orders o
WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.id = o.customer_id);
```

| order_id | customer_id | amount |
|---|---|---|
| 104 | 9 | 70 |
| 105 | NULL | 30 |

```quiz
[
  {
    "q": "What does a foreign key do?\nForeign Key က ဘာလုပ်သလဲ?",
    "options": ["Identifies each row uniquely", "References the key of a related row", "Sorts the table"],
    "answer": 1,
    "why": "orders.customer_id references customers.id.\nအခြား Table ရဲ့ Key ကို ညွှန်းပါတယ်။"
  },
  {
    "q": "Which orders does the Try-it query return?\nTry it query က ဘယ် Order တွေ ပြန်ပေးသလဲ?",
    "options": ["101 and 102", "104 and 105", "Only 105"],
    "answer": 1,
    "why": "104 points to a missing customer, 105 has NULL — neither has a matching customer.\nကိုက်ညီတဲ့ customer မရှိတာ ၂ ခုပါ။"
  },
  {
    "q": "What would a real foreign key constraint do with order 104?\nForeign key constraint ရှိရင် Order 104 ကို ဘာလုပ်မလဲ?",
    "options": ["Accept it", "Reject it", "Change it to NULL"],
    "answer": 1,
    "why": "Customer 9 does not exist, so the insert would be rejected.\nCustomer 9 မရှိလို့ လက်မခံပါ။"
  }
]
```
