## The idea

Give a class **related duties** only. When parts change for **different reasons**, split them into separate components. If a simple **function** is enough, you don't need a class.

Class တစ်ခုမှာ ဆက်စပ်နေတဲ့ တာဝန်တွေကို စုထားပါ။ ပြောင်းလဲရတဲ့ အကြောင်းရင်းမတူရင် သီးခြား component ခွဲဖို့ စဉ်းစားပါ။ ရိုးရှင်းတဲ့ function လုံလောက်ရင် class မလိုပါ။

## Real-world analogy

In a shop, the person who keeps the accounts and the person who serves customers have different jobs.

ဆိုင်မှာ စာရင်းကိုင်သူနဲ့ ဈေးရောင်းသူ တာဝန်မတူသလိုပါ။

## Python example

```python
class Invoice:
    def __init__(self, prices):
        self.prices = list(prices)

    def total(self):
        return sum(self.prices)

def format_invoice(invoice):
    return f"Total: {invoice.total()}"

print(format_invoice(Invoice([100, 200])))
```

```text
Total: 300
```

| Responsibility | Lives in | Changes when… |
|---|---|---|
| Calculating the total | `Invoice.total()` | Pricing rules change |
| Showing it as text | `format_invoice()` — a plain function | The display format changes |

Calculation and formatting change for different reasons, so they are kept apart. `format_invoice` has no state of its own — a function is enough.

တွက်ချက်ခြင်းနဲ့ ပြသခြင်းက ပြောင်းရတဲ့ အကြောင်း မတူလို့ ခွဲထားပါတယ်။ `format_invoice` မှာ state မရှိလို့ function ရိုးရိုး လုံလောက်ပါတယ်။

> [!TRY]
> Write the discount calculation as a separate function. Hint: `def discount(total): return total * 0.9`
>
> Discount တွက်ချက်မှုကို သီးခြား function ရေးပါ။

```python
def discount(total):
    return total * 0.9

print(discount(Invoice([100, 200]).total()))   # 270.0
```

```quiz
[
  {
    "q": "Why is formatting outside Invoice?\nFormatting ကို Invoice အပြင်မှာ ဘာကြောင့် ထားသလဲ?",
    "options": ["It changes for a different reason than the total", "Functions are faster", "Invoice cannot return strings"],
    "answer": 0,
    "why": "Display rules and pricing rules change independently.\nပြောင်းလဲရတဲ့ အကြောင်း မတူလို့ ခွဲထားပါတယ်။"
  },
  {
    "q": "When is a plain function better than a class?\nဘယ်အချိန် class ထက် function က ပိုသင့်တော်သလဲ?",
    "options": ["When there is no state to keep", "Never", "Always"],
    "answer": 0,
    "why": "No state, one job → a function is simpler.\nState မရှိရင် function လုံလောက်ပါတယ်။"
  },
  {
    "q": "What does discount(300) return?\ndiscount(300) က ဘာပြန်ပေးမလဲ?",
    "options": ["30", "270.0", "300"],
    "answer": 1,
    "why": "300 × 0.9 = 270.0 (a float).\n300 × 0.9 = 270.0 ပါ။"
  }
]
```
