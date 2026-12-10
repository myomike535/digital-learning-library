## The idea

`__init__` sets the **starting state** of a new instance. `self` points to the current instance — Python passes it automatically when you call a method.

`__init__` က instance အသစ်ရဲ့ state ကို စတင်သတ်မှတ်ပေးတယ်။ `self` က လက်ရှိ instance ကို ရည်ညွှန်းတယ်။ Python က instance method ခေါ်ချိန်မှာ self ကို အလိုအလျောက် ပေးတယ်။

## Real-world analogy

When someone registers, they get a name and an ID straight away.

စာရင်းသွင်းချိန်မှာ လူတစ်ယောက်စီအတွက် နာမည်နဲ့ ID သတ်မှတ်သလိုပါ။

## Python example

```python
class User:
    def __init__(self, name, uid):
        self.name = name
        self.uid = uid

    def label(self):
        return f"{self.uid}: {self.name}"

print(User("Su", 101).label())
```

```text
101: Su
```

What happens:

1. `User("Su", 101)` creates an object and runs `__init__` with `name="Su"`, `uid=101`.
2. `self.name = name` stores the value **on that object**.
3. `.label()` is called; Python passes the same object as `self`, so `self.uid` is `101`.

`User("Su", 101)` က Object ဖန်တီးပြီး `__init__` ကို run တယ်။ `self.name = name` က အဲ့ Object ပေါ်မှာ သိမ်းတယ်။ `.label()` ခေါ်တော့ Python က အဲ့ Object ကိုပဲ `self` အဖြစ် ပေးပါတယ်။

> [!MISTAKE]
> Forgetting `self.` — writing `name = name` inside `__init__` only creates a local variable that disappears; the object never gets a `name`, and `u.name` later fails with `AttributeError: 'User' object has no attribute 'name'`.
>
> `__init__` ထဲမှာ `self.` မေ့ပြီး `name = name` ရေးရင် local variable ပဲ ဖြစ်ပြီး Object မှာ `name` မရှိပါဘူး။

> [!TRY]
> Print the label of a second user. Hint: `print(User("Min", 102).label())`
>
> User နှစ်ယောက်ရဲ့ label ကို ထုတ်ပါ။

```python
print(User("Min", 102).label())   # 102: Min
```

```quiz
[
  {
    "q": "When does __init__ run?\n__init__ က ဘယ်အချိန် run သလဲ?",
    "options": ["When the object is created", "When the program ends", "Only when you call it by name"],
    "answer": 0,
    "why": "User(...) creates the object and runs __init__ automatically.\nObject ဖန်တီးချိန်မှာ အလိုအလျောက် run ပါတယ်။"
  },
  {
    "q": "What is self?\nself ဆိုတာ ဘာလဲ?",
    "options": ["The class", "The current object", "A keyword you must type when calling"],
    "answer": 1,
    "why": "self refers to the instance; Python passes it automatically.\nself က လက်ရှိ instance ကို ညွှန်းပါတယ်။"
  },
  {
    "q": "What does User(\"Min\", 102).label() return?\nဒီ code က ဘာ ပြန်ပေးမလဲ?",
    "options": ["Min: 102", "102: Min", "User"],
    "answer": 1,
    "why": "label() returns f\"{self.uid}: {self.name}\".\nuid အရင်၊ name နောက်မှ ပါပါတယ်။"
  }
]
```
