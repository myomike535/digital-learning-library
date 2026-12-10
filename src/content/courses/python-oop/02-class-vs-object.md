## The idea

A **class** is the blueprint for creating objects; an **object** is one **instance** of that class. Each object can keep its own **state**.

Class သည် Object များဖန်တီးရန် သတ်မှတ်ချက်ဖြစ်ပြီး Object သည် ထို Class ၏ instance တစ်ခုဖြစ်တယ်။ Object တစ်ခုစီမှာ ကိုယ်ပိုင် state ရှိနိုင်တယ်။

## Real-world analogy

A house plan is the class; the houses built from that plan are the objects.

အိမ်ပုံစံတစ်ခုက Class ဖြစ်ပြီး ထိုပုံစံအတိုင်း ဆောက်ထားတဲ့ အိမ်တွေက Object ဖြစ်တယ်။

## Python example

```python
class Student:
    def __init__(self, name):
        self.name = name

a = Student("Aye")
b = Student("Min")
print(a.name, b.name)
```

```text
Aye Min
```

One class, two objects: `a` and `b` are both `Student` objects, but each remembers its own `name`.

Class တစ်ခုတည်းကနေ Object နှစ်ခု — `a` နဲ့ `b` နှစ်ခုလုံး `Student` ဖြစ်ပေမဲ့ `name` ကိုယ်စီ မှတ်ထားပါတယ်။

| | Class | Object |
|---|---|---|
| What it is | The blueprint (`Student`) | One instance (`a`, `b`) |
| How many | Written once | As many as you create |
| အဓိပ္ပာယ် | ပုံစံ | ပုံစံကနေ ဆောက်ထားတဲ့ instance |

> [!TRY]
> Create one more student. Hint: `c = Student("Su")`
>
> Student တစ်ယောက် ထပ်ဖန်တီးပါ။

```python
c = Student("Su")
print(c.name)   # Su
```

```quiz
[
  {
    "q": "In the house analogy, what is the class?\nအိမ် ဥပမာမှာ Class က ဘာလဲ?",
    "options": ["The house plan", "Each built house", "The street"],
    "answer": 0,
    "why": "The plan is the blueprint; houses built from it are objects.\nအိမ်ပုံစံက Class၊ ဆောက်ပြီးသား အိမ်တွေက Object ပါ။"
  },
  {
    "q": "a = Student(\"Aye\") and b = Student(\"Min\"). How many classes?\nဒီ code မှာ Class ဘယ်နှစ်ခု ရှိသလဲ?",
    "options": ["1", "2", "0"],
    "answer": 0,
    "why": "One class (Student), two objects (a and b).\nClass တစ်ခု၊ Object နှစ်ခု ဖြစ်ပါတယ်။"
  },
  {
    "q": "Do a and b share the same name?\na နဲ့ b က name တူတူ မျှဝေသလား?",
    "options": ["Yes", "No — each object keeps its own state"],
    "answer": 1,
    "why": "self.name is stored on each object separately.\nObject တစ်ခုစီမှာ ကိုယ်ပိုင် state ရှိပါတယ်။"
  }
]
```
