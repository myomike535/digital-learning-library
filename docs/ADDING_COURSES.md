# Adding a free online reading course

A reading course is a folder in `src/content/courses/` with one `course.json` and one Markdown file per lesson. You don't need to change any code.

```
src/content/courses/
  sql-fundamentals/            ← folder name = course id = URL /courses/sql-fundamentals
    course.json
    01-think-in-tables.md      ← lesson id = file name; must start with 01-, 02-, … in order
    02-build-your-database.md
```

## 1. course.json

```json
{
  "id": "sql-fundamentals",
  "title": "SQL Fundamentals",
  "subtitle": "Beginner to Practical | SQL Server + T-SQL",
  "description": { "en": "One or two sentences in English.", "my": "မြန်မာလို ဖော်ပြချက် (or null)" },
  "level": "beginner",
  "category": "database",
  "bookId": "sql-complete-handbook",
  "status": "draft",
  "outcomes": [{ "en": "What the learner can do after the course", "my": "မြန်မာလို (or null)" }],
  "lessons": [
    { "id": "01-think-in-tables", "title": "Think in Tables", "summary": "One line in English.", "summaryMy": "မြန်မာလို တစ်ကြောင်း (or null)" }
  ]
}
```

| Field | Rule |
|---|---|
| `id` | Same as the folder name, kebab-case |
| `level` | `beginner` · `intermediate` · `advanced` |
| `category` | An id from `src/data/categories.json` |
| `bookId` | The handbook in `books.json` the course is based on, or `null`. That book's page then shows **"Read the free online course"** |
| `status` | `draft` = only in `npm run dev` and Vercel preview links · `published` = live on the public site |
| `lessons` | In reading order. Ids start `01-`, `02-` … with no gaps. Each needs a matching `.md` file |

## 2. Lesson Markdown

Lessons are **bilingual**: write each idea in English first, then the same idea in Myanmar as its own paragraph. Keep technical terms and code in English. Paragraphs, list items and table cells written mainly in Myanmar get `lang="my"` automatically (Myanmar font and line height). Reading time counts one language, not both. Start sections with `## `.
- **Do not** use a `# ` heading, because the lesson title comes from `course.json`.

````markdown
## ဒီ lesson မှာ သင်ယူရမယ့်အရာ

- point one
- point two

## SELECT & WHERE

Normal text, **bold**, `inline code`, [a link to a book](/books/sql-handbook).

```sql
SELECT CustomerName, City
FROM dbo.LabCustomers
WHERE City = N'Yangon';
```

| CustomerName | City |
|---|---|
| Aung | Yangon |

> [!TRY]
> Your exercise text.

> [!MISTAKE] Optional custom title
> What usually goes wrong.
````

- **Code blocks** need a language: `sql`, `python`, `json`, `javascript`, `typescript`, `bash`, `powershell`, `yaml`, `csharp`, `html`, `css`, `dockerfile`, or `text` for plain output. Every block gets a **Copy** button automatically.
- **Callouts:** `[!TRY]`, `[!MISTAKE]`, `[!REMEMBER]`, `[!WARNING]`, `[!TIP]`, `[!NOTE]`.
- **Links** must be internal (`/books/…`, `/courses/…`) or `https://` on an allowed host (see `src/lib/links.ts`).
- **Not allowed:** raw HTML and images. The build stops with a clear message if you use them.
- **Reading time** ("N min read") is calculated automatically.

## 3. Quiz (optional, one per lesson)

Put one `quiz` block at the end of the lesson. `answer` is the position of the correct option, counting from **0**.

````markdown
```quiz
[
  {
    "q": "What does a primary key do?\nPrimary Key ရဲ့ အလုပ်က ဘာလဲ?",
    "options": ["Identifies each row uniquely", "Joins two tables"],
    "answer": 0,
    "why": "Short explanation shown after checking."
  }
]
```
````

## 4. Check, review, publish

1. Run `npm run validate`. It checks `course.json`, the lesson files and every quiz, and lists anything to fix.
2. Run `npm run dev` and open `/courses`. Drafts are visible here.
3. Push to the `courses` branch. Vercel builds a **preview link** that shows the drafts; preview links ask for your Vercel login.
4. When the course is approved, set `"status": "published"` and merge to `main`. It goes live, and its pages join the sitemap.

Every SQL script in a lesson must be run before publishing, and its result must match the **Expected result** table in the lesson.
