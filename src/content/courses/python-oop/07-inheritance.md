## The idea

With **inheritance**, a class receives another class's behaviour and can **extend** it. Use it for **is-a** relationships — not just to reuse code.

Class တစ်ခုက အခြား Class ရဲ့ behavior ကို ဆက်ခံပြီး တိုးချဲ့နိုင်တယ်။ Is-a relationship တကယ်ရှိမှ သုံးသင့်တယ်။ Code ပြန်သုံးချင်ရုံနဲ့ inheritance သုံးဖို့ မလိုပါ။

## Real-world analogy

A dog **is an** animal. A car **has an** engine — but a car is not an engine, so that is not inheritance.

ခွေးသည် တိရစ္ဆာန်တစ်မျိုးဖြစ်တယ်။ ကားမှာ အင်ဂျင်ပါဝင်တာကတော့ is-a မဟုတ်ပါ။

## Python example

```python
class Animal:
    def eat(self):
        return "Eating"

class Dog(Animal):
    def speak(self):
        return "Woof"

dog = Dog()
print(dog.eat(), dog.speak())
```

```text
Eating Woof
```

`Dog(Animal)` means "Dog is an Animal". `Dog` writes only `speak()`, yet `dog.eat()` works because it is **inherited** from `Animal`.

`Dog(Animal)` က "Dog သည် Animal ဖြစ်တယ်" လို့ ဆိုလိုတယ်။ `Dog` မှာ `speak()` ပဲ ရေးထားပေမဲ့ `eat()` ကို `Animal` ကနေ ဆက်ခံ ရပါတယ်။

| Relationship | Question | Use |
|---|---|---|
| **is-a** | Is a dog an animal? Yes | Inheritance |
| **has-a** | Is a car an engine? No — it *has* one | Composition (lesson 09) |

> [!TRY]
> Add a `Cat` class and call `eat()`. Hint: `class Cat(Animal): pass`
>
> Cat class ထည့်ပြီး eat() ခေါ်ပါ။

```python
class Cat(Animal):
    pass

print(Cat().eat())   # Eating
```

```quiz
[
  {
    "q": "When should you use inheritance?\nInheritance ကို ဘယ်အချိန် သုံးသင့်သလဲ?",
    "options": ["Whenever two classes share some code", "When there is a real is-a relationship", "Never"],
    "answer": 1,
    "why": "Inheritance models is-a; sharing code alone is not a reason.\nIs-a relationship တကယ်ရှိမှ သုံးပါ။"
  },
  {
    "q": "Why does dog.eat() work?\ndog.eat() ဘာကြောင့် အလုပ်လုပ်သလဲ?",
    "options": ["Dog defines eat()", "eat() is inherited from Animal", "Python creates it"],
    "answer": 1,
    "why": "Dog inherits every method of Animal.\nDog က Animal ရဲ့ method တွေကို ဆက်ခံပါတယ်။"
  },
  {
    "q": "A car has an engine. Which relationship is it?\nကားမှာ အင်ဂျင် ပါတယ် — ဘယ် relationship လဲ?",
    "options": ["is-a (inheritance)", "has-a (composition)"],
    "answer": 1,
    "why": "A car is not an engine; it contains one.\nကားက အင်ဂျင် မဟုတ်ပါ — ပါဝင်တာပါ။"
  }
]
```
