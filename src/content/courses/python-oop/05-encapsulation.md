## The idea

**Encapsulation** means setting rules for **how** an object's data may change. In Python, a leading underscore (`_balance`) is a **convention** for internal use — it is not a lock.

Data ကို မည်သို့ပြောင်းလဲနိုင်ကြောင်း စည်းမျဉ်းသတ်မှတ်ပေးခြင်းဖြစ်တယ်။ Python မှာ `_balance` သည် internal use အတွက် convention ဖြစ်ပြီး အပြင်က လုံးဝဝင်မရနိုင်တာ မဟုတ်ပါ။

## Real-world analogy

A bank account is controlled through deposit and withdrawal rules — you can't just edit the balance.

ဘဏ်အကောင့်ကို ငွေသွင်းခြင်း၊ ငွေထုတ်ခြင်း စည်းမျဉ်းနဲ့ ထိန်းချုပ်သလိုပါ။

## Python example

```python
class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Positive only")
        self._balance += amount

    @property
    def balance(self):
        return self._balance

a = Account()
a.deposit(100)
print(a.balance)
```

```text
100
```

- `deposit()` is the only intended way in — and it **checks** the rule (`amount <= 0` is rejected).
- `@property` lets you **read** `a.balance` like an attribute, but there is no setter, so `a.balance = 999` fails.

`deposit()` က စည်းမျဉ်း စစ်ပြီးမှ ငွေထည့်တယ်။ `@property` က `a.balance` ကို ဖတ်ခွင့်ပေးပေမဲ့ setter မရှိလို့ `a.balance = 999` လို့ ပြင်လို့ မရပါ။

```text
>>> a.balance = 999
AttributeError: property 'balance' of 'Account' object has no setter
```

> [!REMEMBER]
> The underscore is a promise between programmers, not protection: `a._balance = 999` still works. Respect it — use the methods.
>
> `_` က programmer တွေကြား သဘောတူညီချက်ပါ — `a._balance = 999` ရေးရင် ပြောင်းသွားပါတယ်။ Method တွေကိုပဲ သုံးပါ။

> [!TRY]
> What happens if you deposit a negative amount? Hint: a `ValueError` is raised.
>
> အနုတ်တန်ဖိုးသွင်းလျှင် ဘာဖြစ်မလဲ။

```python
a.deposit(-50)
# ValueError: Positive only
```

```quiz
[
  {
    "q": "What does a._balance (with an underscore) mean in Python?\nPython မှာ _balance ရဲ့ _ က ဘာကို ဆိုလိုသလဲ?",
    "options": ["It is impossible to change from outside", "It is for internal use by convention", "It is a constant"],
    "answer": 1,
    "why": "The underscore is a convention; Python does not block access.\n_ က convention ပါ — Python က ပိတ်မထားပါ။"
  },
  {
    "q": "What does a.deposit(-50) do?\na.deposit(-50) က ဘာဖြစ်မလဲ?",
    "options": ["Balance becomes 50", "Raises ValueError: Positive only", "Nothing"],
    "answer": 1,
    "why": "deposit() rejects amounts <= 0.\ndeposit() က 0 နဲ့ အောက် တန်ဖိုးကို လက်မခံပါ။"
  },
  {
    "q": "Why does a.balance = 999 fail?\na.balance = 999 ဘာကြောင့် မရသလဲ?",
    "options": ["balance is a read-only property (no setter)", "999 is too large", "Accounts cannot change"],
    "answer": 0,
    "why": "@property without a setter can be read but not assigned.\nSetter မရှိလို့ ဖတ်လို့ပဲ ရပါတယ်။"
  }
]
```
