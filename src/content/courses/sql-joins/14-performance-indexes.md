## The idea

A suitable **index** on the columns used in a JOIN can help when there is a lot of data. Check with the **query plan** — don't guess.

JOIN သုံးတဲ့ Column တွေမှာ သင့်တော်တဲ့ Index ရှိရင် Data များတဲ့အခါ အကူအညီ ဖြစ်နိုင်ပါတယ်။ Query Plan နဲ့ စစ်ဆေးပါ။

## SQL example

```sql
EXPLAIN QUERY PLAN
SELECT c.name, o.order_id
FROM customers c
JOIN orders o ON c.id = o.customer_id;
```

| detail |
|---|
| SCAN o |
| SEARCH c USING INTEGER PRIMARY KEY (rowid=?) |

SQLite reads (`SCAN`) every order and, for each one, looks up the customer by its primary key (`SEARCH`). (SQLite also prints `id`, `parent` and `notused` columns; only `detail` is shown here.)

SQLite က Order အားလုံးကို `SCAN` ဖတ်ပြီး Order တစ်ခုစီအတွက် Customer ကို primary key နဲ့ `SEARCH` ရှာပါတယ်။

> [!NOTE]
> Indexes cost **storage** and slow down **writes**; they are not always faster. With a handful of rows, a scan is perfectly fine.
>
> Index က နေရာယူပြီး write ကို နှေးစေပါတယ် — အမြဲ မြန်တာ မဟုတ်ပါ။

**Key takeaway:** measure the actual workload; don't assume an index is used.

**အဓိက အချက်:** Workload အစစ်ကို တိုင်းတာပါ — Index သုံးမယ်လို့ မယူဆပါနဲ့။

> [!TRY]
> Create an index on `orders(customer_id)` and inspect the plan again.
>
> `orders(customer_id)` မှာ Index ဆောက်ပြီး Plan ကို ပြန်ကြည့်ပါ။

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);

EXPLAIN QUERY PLAN
SELECT c.name, o.order_id
FROM customers c
JOIN orders o ON c.id = o.customer_id;
```

| detail |
|---|
| SCAN o USING COVERING INDEX idx_orders_customer |
| SEARCH c USING INTEGER PRIMARY KEY (rowid=?) |

On SQLite 3.49 the plan now reads orders **through the new index** — the index holds both `customer_id` and the row id, so it "covers" the query. It is still a full scan of 5 rows; the real benefit appears with much more data.

SQLite 3.49 မှာ Plan က Index အသစ်ကနေ ဖတ်ပါတယ် (covering index)။ Row ၅ ကြောင်းပဲ ရှိလို့ scan ပဲ ဖြစ်နေသေးပြီး Data များမှ အကျိုး မြင်ရပါမယ်။

```quiz
[
  {
    "q": "How do you see how SQLite runs a query?\nSQLite က query ကို ဘယ်လို run မလဲ ဘယ်လို ကြည့်မလဲ?",
    "options": ["EXPLAIN QUERY PLAN", "SHOW INDEX", "DESCRIBE"],
    "answer": 0,
    "why": "EXPLAIN QUERY PLAN prints the plan steps.\nPlan ကို EXPLAIN QUERY PLAN နဲ့ ကြည့်ပါ။"
  },
  {
    "q": "Are indexes always faster?\nIndex က အမြဲ မြန်သလား?",
    "options": ["Yes", "No — they cost storage and write time"],
    "answer": 1,
    "why": "Measure; small tables often don't benefit.\nတိုင်းတာပြီးမှ ဆုံးဖြတ်ပါ။"
  },
  {
    "q": "What does SEARCH c USING INTEGER PRIMARY KEY mean?\nSEARCH c USING INTEGER PRIMARY KEY ဆိုတာ ဘာလဲ?",
    "options": ["Each customer is looked up directly by its key", "All customers are scanned", "An index was created"],
    "answer": 0,
    "why": "SQLite jumps to the customer row by its rowid.\nPrimary key နဲ့ တိုက်ရိုက် ရှာပါတယ်။"
  }
]
```
