## The idea

OOP (object-oriented programming) organises a problem as **objects** — things that combine **data** and **actions**. You don't need to wrap everything in a class.

OOP ဆိုတာ ပြဿနာတစ်ခုကို Data နဲ့ လုပ်ဆောင်ချက်တွေ ပေါင်းစည်းထားတဲ့ Object များအဖြစ် စဉ်းစားရေးသားတဲ့ နည်းလမ်းပါ။ အရာအားလုံးကို Class လုပ်ဖို့တော့ မလိုပါဘူး။

## Real-world analogy

A car has data — colour, fuel level — and actions: it can drive and stop.

ကားတစ်စီးမှာ အရောင်၊ အမြန်နှုန်း ရှိပြီး မောင်းခြင်း၊ ရပ်ခြင်း လုပ်နိုင်တယ်။

## Python example

```python
class Car:
    def drive(self):
        return "Moving"

car = Car()
print(car.drive())
```

```text
Moving
```

- `class Car:` describes what every car can do.
- `car = Car()` creates one car **object**.
- `car.drive()` asks that object to perform its action.

`class Car:` က ကားတိုင်း ဘာလုပ်နိုင်လဲ ဖော်ပြတယ်။ `car = Car()` က ကား Object တစ်စီး ဖန်တီးတယ်။ `car.drive()` က အဲ့ Object ကို လုပ်ဆောင်ချက် လုပ်ခိုင်းတာပါ။

> [!TIP]
> Think in objects when data and the actions on that data belong together. A small script that only adds two numbers is fine as a plain function.
>
> Data နဲ့ အဲ့ Data ပေါ်က လုပ်ဆောင်ချက်တွေ အတူတကွ ရှိမှ Object အဖြစ် စဉ်းစားပါ။ ဂဏန်း ၂ လုံး ပေါင်းရုံ script အသေးအတွက် function ရိုးရိုးပဲ လုံလောက်ပါတယ်။

> [!TRY]
> Add a `stop()` method to `Car`. Hint: `def stop(self): return "Stopped"`
>
> Car မှာ `stop()` method ထည့်ပါ။

```python
class Car:
    def drive(self):
        return "Moving"

    def stop(self):
        return "Stopped"

print(Car().stop())   # Stopped
```

```quiz
[
  {
    "q": "What does an object combine?\nObject က ဘာတွေကို ပေါင်းထားသလဲ?",
    "options": ["Data and actions", "Only numbers", "Files and folders"],
    "answer": 0,
    "why": "An object keeps its data together with the actions that work on it.\nObject က Data နဲ့ လုပ်ဆောင်ချက်ကို အတူ ထားပါတယ်။"
  },
  {
    "q": "What does car = Car() do?\ncar = Car() က ဘာလုပ်သလဲ?",
    "options": ["Defines the class", "Creates a Car object", "Calls drive()"],
    "answer": 1,
    "why": "Calling the class creates a new object (an instance).\nClass ကို ခေါ်လိုက်ရင် Object အသစ် ဖန်တီးပါတယ်။"
  },
  {
    "q": "Must everything in Python be a class?\nPython မှာ အရာအားလုံး Class ဖြစ်ရမလား?",
    "options": ["Yes, always", "No — use a class when data and actions belong together"],
    "answer": 1,
    "why": "OOP is a tool; simple tasks can stay plain functions.\nအရာအားလုံးကို Class လုပ်ဖို့ မလိုပါ။"
  }
]
```
