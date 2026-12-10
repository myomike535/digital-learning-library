## The idea

In a library system, a **Book** keeps its own state (borrowed or not) and a **Library** keeps the list of books. A rule protects the state: a borrowed book can't be borrowed again.

Library System တစ်ခုမှာ Book က စာအုပ်ရဲ့ state ကို ထိန်းပြီး Library က စာအုပ်စာရင်းကို စီမံမယ်။ Borrow လုပ်ပြီးသား စာအုပ်ကို ထပ်မငှားနိုင်အောင် စည်းမျဉ်းထည့်မယ်။

## Real-world analogy

A librarian keeps the books in order and controls who borrows them.

စာကြည့်တိုက်က စာအုပ်များကို စုစည်းပြီး ငှားရမ်းမှုကို စီမံတယ်။

## Python example

```python
class Book:
    def __init__(self, title):
        self.title = title
        self.borrowed = False

    def borrow(self):
        if self.borrowed:
            return False
        self.borrowed = True
        return True

class Library:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

library = Library()
book = Book("Python")
library.add(book)
assert book.borrow() is True
assert book.borrow() is False
print("Tests passed")
```

```text
Tests passed
```

This small project uses the whole course:

| Idea | Where |
|---|---|
| State and behaviour (lesson 03) | `borrowed` + `borrow()` |
| `__init__` and `self` (lesson 04) | Every class sets its starting state |
| Encapsulation (lesson 05) | `borrow()` refuses a second borrow |
| Composition (lesson 09) | A `Library` **has** books |
| Testing | `assert` checks the behaviour — if a check fails, Python stops with `AssertionError` |

Project သေးသေးလေးမှာ course တစ်ခုလုံးက အချက်တွေ ပါပါတယ်။ `assert` က behavior ကို စစ်ပြီး မှားရင် `AssertionError` နဲ့ ရပ်ပါတယ်။

> [!TRY]
> Add `return_book()` and write a test that the book can be borrowed again. Hint: set `borrowed = False`, then `assert` on `borrow()`.
>
> return_book() ထည့်ပြီး ထပ်ငှားနိုင်ကြောင်း test ရေးပါ။ borrowed = False ပြန်သတ်မှတ်ပြီး borrow() ကို assert လုပ်ပါ။

```python
    def return_book(self):          # add inside class Book
        self.borrowed = False

book.return_book()
assert book.borrow() is True
print("return_book test passed")
```

## OOP thinking checklist

| Step | English | မြန်မာ |
|---|---|---|
| 01 · Identify objects | Find the data and behaviour in the problem first | ပြဿနာထဲက Data နဲ့ Behavior ကို အရင်ရှာပါ |
| 02 · Protect invariants | Guard state changes with rules | State ပြောင်းလဲမှုတွေကို စည်းမျဉ်းနဲ့ ထိန်းပါ |
| 03 · Choose relationships | Inheritance for is-a, composition for has-a | Is-a အတွက် inheritance၊ Has-a အတွက် composition စဉ်းစားပါ |
| 04 · Keep it simple | Use a function if a class isn't needed | Class မလိုရင် function သုံးပါ |
| 05 · Test behavior | Check both normal cases and wrong inputs | ပုံမှန်အခြေအနေနဲ့ မှားယွင်းတဲ့ input နှစ်မျိုးလုံး စစ်ပါ |

Further reading: [Python tutorial — Classes](https://docs.python.org/3/tutorial/classes.html)

**🎉 You have completed Python OOP Concepts.**

**Python OOP Concepts ကို ပြီးဆုံးပါပြီ — ဂုဏ်ယူပါတယ်။**

```quiz
[
  {
    "q": "What does book.borrow() return the second time?\nဒုတိယအကြိမ် book.borrow() က ဘာပြန်ပေးမလဲ?",
    "options": ["True", "False", "An error"],
    "answer": 1,
    "why": "The book is already borrowed, so the rule returns False.\nငှားပြီးသားမို့ False ပြန်ပေးပါတယ်။"
  },
  {
    "q": "What happens if an assert check is false?\nassert စစ်ချက် မှားရင် ဘာဖြစ်မလဲ?",
    "options": ["Nothing", "Python raises AssertionError", "It prints a warning and continues"],
    "answer": 1,
    "why": "assert stops the program with AssertionError when the condition is false.\nအခြေအနေ မှားရင် AssertionError နဲ့ ရပ်ပါတယ်။"
  },
  {
    "q": "Library keeps a list of books. Which relationship is that?\nLibrary မှာ books list ရှိတယ် — ဘယ် relationship လဲ?",
    "options": ["is-a (inheritance)", "has-a (composition)"],
    "answer": 1,
    "why": "A library has books; it is not a book.\nLibrary မှာ စာအုပ်တွေ ပါပါတယ်။"
  },
  {
    "q": "Which checklist step means \"guard state changes with rules\"?\n\"State ပြောင်းလဲမှုကို စည်းမျဉ်းနဲ့ ထိန်း\" ဆိုတာ ဘယ် step လဲ?",
    "options": ["Identify objects", "Protect invariants", "Keep it simple"],
    "answer": 1,
    "why": "Invariants are rules that must always hold, like \"no double borrow\".\nInvariant ဆိုတာ အမြဲမှန်ရမယ့် စည်းမျဉ်းပါ။"
  }
]
```
