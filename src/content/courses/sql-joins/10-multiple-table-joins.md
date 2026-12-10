## The idea

Real questions often need **several tables**. Follow the keys step by step: **Customer → Order → Item → Product**.

Customer, Order, Item နဲ့ Product တွေကို Key တစ်ဆင့်ချင်း ချိတ်ဆက်ပြီး အသေးစိတ် Data ရယူနိုင်ပါတယ်။

## SQL example

```sql
SELECT c.name, o.order_id, p.name AS product, i.qty
FROM customers c
JOIN orders o   ON c.id = o.customer_id
JOIN items i    ON o.order_id = i.order_id
JOIN products p ON i.product_id = p.id
ORDER BY o.order_id;
```

| name | order_id | product | qty |
|---|---|---|---|
| Ana | 101 | Book | 3 |
| Ana | 102 | Book | 2 |
| Ben | 103 | Bag | 1 |

Each `JOIN … ON` adds one link of the chain. Each join can also **multiply rows**: an order with three item lines would appear three times. Always know your intended **result grain** — here, one row per item line.

`JOIN … ON` တစ်ခုစီက chain တစ်ဆင့်စီ ထည့်ပါတယ်။ JOIN တိုင်း Row ပွားနိုင်လို့ ရလဒ်ရဲ့ grain (ဒီမှာ item line တစ်ခု တစ်ကြောင်း) ကို အမြဲ သတိထားပါ။

**Key takeaway:** Customer → Order → Item → Product.

> [!TRY]
> Calculate each matched item's line total (`qty × price`).
>
> Item line တစ်ခုချင်းစီရဲ့ စုစုပေါင်း (`qty × price`) ကို တွက်ပါ။

```sql
SELECT o.order_id, p.name, i.qty * p.price AS line_total
FROM customers c
JOIN orders o   ON c.id = o.customer_id
JOIN items i    ON o.order_id = i.order_id
JOIN products p ON i.product_id = p.id;
```

| order_id | name | line_total |
|---|---|---|
| 101 | Book | 30 |
| 102 | Book | 20 |
| 103 | Bag | 25 |

(The prices come from the course's example data: Book 10, Bag 25.)

(Price တွေက course ရဲ့ ဥပမာ data ဖြစ်ပါတယ်: Book 10, Bag 25။)

```quiz
[
  {
    "q": "What is the chain of tables in the example?\nဥပမာမှာ Table chain က ဘာလဲ?",
    "options": ["Customer → Order → Item → Product", "Product → Customer", "Order → Employee"],
    "answer": 0,
    "why": "Each ON follows one key to the next table.\nKey တစ်ဆင့်ချင်း ချိတ်ပါတယ်။"
  },
  {
    "q": "What is the result grain of this query?\nဒီ query ရဲ့ grain က ဘာလဲ?",
    "options": ["One row per customer", "One row per item line", "One row per product"],
    "answer": 1,
    "why": "items is the most detailed table joined, so each item line is one row.\nItem line တစ်ခု တစ်ကြောင်း ဖြစ်ပါတယ်။"
  },
  {
    "q": "What is order 101's line total?\nOrder 101 ရဲ့ line total က ဘယ်လောက်လဲ?",
    "options": ["3", "30", "120"],
    "answer": 1,
    "why": "3 books × price 10 = 30.\n3 × 10 = 30။"
  }
]
```
