## The idea

An **attribute** is an object's data (its **state**); a **method** is something the object can do (its **behaviour**). Keep state changes inside methods.

Attribute ဆိုတာ Object ရဲ့ အချက်အလက်ဖြစ်ပြီး Method ဆိုတာ Object ရဲ့ လုပ်ဆောင်ချက်ဖြစ်တယ်။ State ပြောင်းလဲမှုကို Method ထဲမှာ ထိန်းချုပ်နိုင်တယ်။

## Real-world analogy

A lamp has a state: on or off. Switching it is the behaviour that changes that state.

မီးခလုတ်မှာ ဖွင့်ထားခြင်း၊ ပိတ်ထားခြင်း ဆိုတဲ့ state ရှိတယ်။

## Python example

```python
class Lamp:
    def __init__(self):
        self.is_on = False

    def switch_on(self):
        self.is_on = True

lamp = Lamp()
lamp.switch_on()
print(lamp.is_on)
```

```text
True
```

| Part | Kind | အမျိုးအစား |
|---|---|---|
| `self.is_on` | Attribute — state | Attribute — အချက်အလက် |
| `switch_on()` | Method — behaviour | Method — လုပ်ဆောင်ချက် |

A new lamp starts **off** (`False`); `switch_on()` is the one place that turns it on.

မီးအသစ်က ပိတ်ထားတဲ့ state (`False`) နဲ့ စပြီး `switch_on()` ကပဲ ဖွင့်ပေးပါတယ်။

> [!TRY]
> Add `switch_off()`. Hint: `def switch_off(self): self.is_on = False`
>
> `switch_off()` ထည့်ပါ။

```python
    def switch_off(self):
        self.is_on = False

lamp.switch_off()
print(lamp.is_on)   # False
```

```quiz
[
  {
    "q": "In Lamp, what is is_on?\nLamp မှာ is_on က ဘာလဲ?",
    "options": ["A method", "An attribute (state)", "A class"],
    "answer": 1,
    "why": "is_on is data stored on the object.\nis_on က Object ရဲ့ အချက်အလက် (attribute) ပါ။"
  },
  {
    "q": "What does a new Lamp() start with?\nLamp() အသစ်က ဘာ state နဲ့ စသလဲ?",
    "options": ["is_on = True", "is_on = False", "No state"],
    "answer": 1,
    "why": "__init__ sets self.is_on = False.\n__init__ က is_on ကို False ထားပါတယ်။"
  },
  {
    "q": "Where should the state change happen?\nState ပြောင်းလဲမှုကို ဘယ်မှာ လုပ်သင့်သလဲ?",
    "options": ["Inside a method like switch_on()", "Anywhere in the program"],
    "answer": 0,
    "why": "Methods keep state changes in one controlled place.\nMethod ထဲမှာ ထိန်းချုပ်ပါ။"
  }
]
```
