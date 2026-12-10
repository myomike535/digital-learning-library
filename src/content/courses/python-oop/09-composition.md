## The idea

**Composition** means an object **uses other objects inside it**. It is a **has-a** relationship, and it keeps the parts separate, so you can replace them easily.

Object တစ်ခုထဲမှာ အခြား Object ကို ထည့်သွင်းအသုံးပြုခြင်းဖြစ်တယ်။ Has-a relationship လို့ ခေါ်တယ်။ လုပ်ဆောင်ချက်များကို သီးခြားထားလို့ အစားထိုးပြင်ဆင်ရလွယ်တယ်။

## Real-world analogy

A car has an engine. A car is not a kind of engine.

ကားမှာ အင်ဂျင်ရှိတယ်။ ကားက အင်ဂျင်တစ်မျိုး မဟုတ်ပါ။

## Python example

```python
class Engine:
    def start(self):
        return "Engine started"

class Car:
    def __init__(self, engine):
        self.engine = engine

    def start(self):
        return self.engine.start()

print(Car(Engine()).start())
```

```text
Engine started
```

`Car` receives an engine in `__init__` and **delegates** to it: `Car.start()` simply calls `self.engine.start()`. The car doesn't care which engine it has, as long as it can `start()`.

`Car` က `__init__` မှာ engine ကို လက်ခံပြီး `start()` ကို engine ဆီ လွှဲပေးပါတယ်။ `start()` ရှိသရွေ့ ဘယ် engine မဆို ရပါတယ်။

> [!TRY]
> Replace the engine with an `ElectricEngine`. Hint: pass an `ElectricEngine` instance that has `start()` into `Car`.
>
> ElectricEngine ဖြင့် အစားထိုးပါ။ start() ပါတဲ့ ElectricEngine instance ကို Car ထဲ ပေးပါ။

```python
class ElectricEngine:
    def start(self):
        return "Electric motor started"

print(Car(ElectricEngine()).start())   # Electric motor started
```

Notice that `Car` did not change at all — that is the strength of composition.

`Car` class ကို လုံးဝ မပြင်ရပါဘူး — ဒါ composition ရဲ့ အားသာချက်ပါ။

```quiz
[
  {
    "q": "Composition describes which relationship?\nComposition က ဘယ် relationship လဲ?",
    "options": ["is-a", "has-a"],
    "answer": 1,
    "why": "A car has an engine.\nကားမှာ အင်ဂျင် ရှိပါတယ်။"
  },
  {
    "q": "What does Car.start() do?\nCar.start() က ဘာလုပ်သလဲ?",
    "options": ["Starts by itself", "Delegates to self.engine.start()", "Creates a new Engine"],
    "answer": 1,
    "why": "The car forwards the call to its engine object.\nEngine ဆီ လွှဲပေးပါတယ်။"
  },
  {
    "q": "To use ElectricEngine, what had to change in Car?\nElectricEngine သုံးဖို့ Car မှာ ဘာပြင်ရသလဲ?",
    "options": ["Nothing", "Car had to inherit ElectricEngine", "Car.start() was rewritten"],
    "answer": 0,
    "why": "Any object with start() can be passed in.\nstart() ရှိတဲ့ Object ဘယ်ဟာမဆို ထည့်လို့ ရပါတယ်။"
  }
]
```
