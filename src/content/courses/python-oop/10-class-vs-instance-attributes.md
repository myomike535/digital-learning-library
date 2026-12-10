## The idea

An **instance attribute** belongs to each object; a **class attribute** is shared by the whole class. A **mutable list** stored as a class attribute is shared by every instance — usually a bug.

Instance attribute က Object တစ်ခုစီပိုင်ပြီး class attribute က Class မှတစ်ဆင့် မျှဝေထားတယ်။ Mutable list ကို class attribute ထားမိလျှင် instance များ မျှဝေသုံးမိနိုင်တယ်။

## Real-world analogy

Students share the same school name, but each student's name is different.

ကျောင်းနာမည် တူနိုင်ပေမယ့် ကျောင်းသားတစ်ယောက်စီရဲ့ နာမည်က သီးခြားပါ။

## Python example

```python
class Student:
    school = "Learning Lab"

    def __init__(self, name):
        self.name = name
        self.skills = []

a = Student("Aye")
b = Student("Min")
a.skills.append("Python")
print(a.skills, b.skills)
```

```text
['Python'] []
```

| Attribute | Where it's defined | Shared? |
|---|---|---|
| `school` | In the class body | Yes — `a.school`, `b.school` and `Student.school` are all `Learning Lab` |
| `name`, `skills` | In `__init__` with `self.` | No — each student has their own |

`school` ကို class ထဲမှာ သတ်မှတ်လို့ အားလုံး မျှဝေပြီး `name`, `skills` ကို `__init__` ထဲမှာ `self.` နဲ့ သတ်မှတ်လို့ ကျောင်းသား တစ်ယောက်စီ ကိုယ်ပိုင် ရှိပါတယ်။

> [!MISTAKE] Common mistake — a shared list
> If `skills = []` sits in the class body instead of `__init__`, both students share **one** list:
>
> ```python
> class SharedStudent:
>     skills = []          # class attribute — shared!
>     def __init__(self, name):
>         self.name = name
>
> a = SharedStudent("Aye")
> b = SharedStudent("Min")
> a.skills.append("Python")
> print(a.skills, b.skills)   # ['Python'] ['Python']
> ```
>
> List တစ်ခုကို instance နှစ်ခု မျှဝေနိုင်တယ် — Min မှာ Python မသင်ရပဲ ပါလာပါတယ်။ List ကို `__init__` ထဲမှာ ဖန်တီးပါ။

> [!TRY]
> Move `skills` into the class body and run it. What happens? Hint: one list can be shared by two instances (see the box above).
>
> skills ကို class ထဲရွှေ့ရင် ဘာဖြစ်မလဲ။

```quiz
[
  {
    "q": "Where should a per-object list be created?\nObject တစ်ခုစီအတွက် list ကို ဘယ်မှာ ဖန်တီးသင့်သလဲ?",
    "options": ["In the class body", "In __init__ with self.", "Outside the class"],
    "answer": 1,
    "why": "self.skills = [] in __init__ gives every object its own list.\n__init__ ထဲမှာ ဖန်တီးရင် တစ်ယောက်စီ ကိုယ်ပိုင် list ရပါတယ်။"
  },
  {
    "q": "What is b.school?\nb.school က ဘာလဲ?",
    "options": ["Min", "Learning Lab", "An error"],
    "answer": 1,
    "why": "school is a class attribute shared by all students.\nClass attribute ကို အားလုံး မျှဝေပါတယ်။"
  },
  {
    "q": "With skills = [] in the class body, what is b.skills after a.skills.append(\"Python\")?\nClass body ထဲမှာ skills = [] ထားရင် b.skills က ဘာဖြစ်မလဲ?",
    "options": ["[]", "['Python']", "None"],
    "answer": 1,
    "why": "Both objects share one class-level list.\nList တစ်ခုတည်းကို မျှဝေသုံးနေလို့ပါ။"
  }
]
```
