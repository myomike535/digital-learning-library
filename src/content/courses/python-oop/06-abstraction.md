## The idea

**Abstraction** shows users only the **interface** they need and hides the inner work. An **abstract class** sets a **contract** that subclasses must fulfil.

အသုံးပြုသူ လိုအပ်တဲ့ interface ကိုသာ ပြပြီး အတွင်းပိုင်းလုပ်ဆောင်ပုံကို ဖုံးကွယ်ထားခြင်းဖြစ်တယ်။ Abstract class က subclass တွေ ဖြည့်ဆည်းရမယ့် contract ကို သတ်မှတ်နိုင်တယ်။

## Real-world analogy

You make coffee by pressing the machine's button — you don't need to know what happens inside.

ကော်ဖီစက်မှာ ခလုတ်နှိပ်ရုံနဲ့ ကော်ဖီရတယ်။ အတွင်းပိုင်းကို သိစရာမလိုပါ။

## Python example

```python
from abc import ABC, abstractmethod

class Payment(ABC):
    @abstractmethod
    def pay(self, amount):
        pass

class Cash(Payment):
    def pay(self, amount):
        return f"Paid {amount} in cash"

print(Cash().pay(500))
```

```text
Paid 500 in cash
```

- `Payment(ABC)` is the contract: "every payment can `pay(amount)`".
- `@abstractmethod` means subclasses **must** implement `pay`.
- Code that receives a `Payment` just calls `pay()` — it doesn't care how cash or card works inside.

`Payment` က contract ဖြစ်ပြီး `@abstractmethod` ကြောင့် subclass တိုင်း `pay` ကို ရေးရပါတယ်။ `Payment` ကို လက်ခံတဲ့ code က `pay()` ကိုပဲ ခေါ်ပြီး အတွင်းပိုင်းကို မသိလည်း ရပါတယ်။

The contract is enforced — you can't create the abstract class itself, or a subclass that forgot `pay`:

Contract ကို Python က တကယ် စစ်ပါတယ် — abstract class ကိုယ်တိုင် (သို့) `pay` မေ့ခဲ့တဲ့ subclass ကို ဖန်တီးလို့ မရပါ:

```text
>>> Payment()
TypeError: Can't instantiate abstract class Payment without an implementation for abstract method 'pay'
```

> [!TRY]
> Add a `CardPayment` class. Hint: inherit from `Payment` and implement `pay()`.
>
> CardPayment class တစ်ခု ထည့်ပါ။ Payment ကို inherit လုပ်ပြီး pay() ကို implement လုပ်ပါ။

```python
class CardPayment(Payment):
    def pay(self, amount):
        return f"Paid {amount} by card"

print(CardPayment().pay(300))   # Paid 300 by card
```

```quiz
[
  {
    "q": "What does abstraction hide?\nAbstraction က ဘာကို ဖုံးကွယ်သလဲ?",
    "options": ["The interface", "The inner details", "The class name"],
    "answer": 1,
    "why": "Users see the interface (pay) and not how it works inside.\nInterface ကိုပဲ ပြပြီး အတွင်းပိုင်းကို ဖုံးထားပါတယ်။"
  },
  {
    "q": "What happens with Payment()?\nPayment() ဆိုရင် ဘာဖြစ်မလဲ?",
    "options": ["Creates a payment", "TypeError — it is abstract", "Returns None"],
    "answer": 1,
    "why": "Abstract classes with abstract methods cannot be instantiated.\nAbstract class ကို တိုက်ရိုက် ဖန်တီးလို့ မရပါ။"
  },
  {
    "q": "What must CardPayment do?\nCardPayment က ဘာလုပ်ရမလဲ?",
    "options": ["Implement pay()", "Call Cash()", "Nothing"],
    "answer": 0,
    "why": "@abstractmethod makes pay() required in every subclass.\nSubclass တိုင်း pay() ကို ရေးရပါတယ်။"
  }
]
```
