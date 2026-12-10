## The idea

**Polymorphism**: the same interface is used, but the **behaviour differs per object**. In Python, objects only need the same method name — no shared parent class is required.

တူညီတဲ့ interface ကို အသုံးပြုပေမယ့် Object အလိုက် behavior ကွဲပြားနိုင်ခြင်းဖြစ်တယ်။ Python မှာ method တူရင် inheritance မရှိဘဲလည်း အသုံးပြုနိုင်တယ်။

## Real-world analogy

"Pay" is one action, but it works differently for cash and for card.

Pay လုပ်တဲ့နည်းက Cash နဲ့ Card အလိုက် လုပ်ဆောင်ပုံကွဲနိုင်တယ်။

## Python example

```python
class Dog:
    def speak(self):
        return "Woof"

class Cat:
    def speak(self):
        return "Meow"

for animal in [Dog(), Cat()]:
    print(animal.speak())
```

```text
Woof
Meow
```

The loop calls `speak()` without asking what type each object is. `Dog` and `Cat` don't share a parent class here — having a `speak()` method is enough.

Loop က Object အမျိုးအစား မမေးဘဲ `speak()` ကို ခေါ်ပါတယ်။ ဒီမှာ `Dog` နဲ့ `Cat` က parent class မမျှဝေပါဘူး — `speak()` method ရှိရင် လုံလောက်ပါတယ်။

> [!TIP]
> `print()` puts each result on its own line, so you see two lines: `Woof`, then `Meow`.
>
> `print()` က တစ်ကြိမ်ကို တစ်ကြောင်း ထုတ်လို့ `Woof` နဲ့ `Meow` နှစ်ကြောင်း ရပါတယ်။

> [!TRY]
> Add a `Bird` class to the loop. Hint: give it a `speak()` method.
>
> Bird class ကို loop ထဲ ထည့်ပါ။ speak() method ပါတဲ့ Bird instance ထည့်ပါ။

```python
class Bird:
    def speak(self):
        return "Tweet"

for animal in [Dog(), Cat(), Bird()]:
    print(animal.speak())
# Woof
# Meow
# Tweet
```

```quiz
[
  {
    "q": "What makes polymorphism work in the example?\nဥပမာမှာ polymorphism ဘာကြောင့် အလုပ်လုပ်သလဲ?",
    "options": ["Both classes inherit from Animal", "Both objects have a speak() method", "The loop checks each type"],
    "answer": 1,
    "why": "Python only needs the same method; no shared parent here.\nMethod တူရင် လုံလောက်ပါတယ်။"
  },
  {
    "q": "What does the loop print?\nLoop က ဘာ ထုတ်မလဲ?",
    "options": ["Woof Meow (one line)", "Woof, then Meow on separate lines", "Meow Woof"],
    "answer": 1,
    "why": "Each print() call prints its own line.\nprint() တစ်ကြိမ်ကို တစ်ကြောင်း ထုတ်ပါတယ်။"
  },
  {
    "q": "To add Bird to the loop, Bird needs…\nBird ကို loop ထဲ ထည့်ဖို့ ဘာလိုသလဲ?",
    "options": ["To inherit from Dog", "A speak() method", "A Cat inside it"],
    "answer": 1,
    "why": "Same interface (speak), different behaviour (Tweet).\nspeak() method ပါရင် ရပါပြီ။"
  }
]
```
