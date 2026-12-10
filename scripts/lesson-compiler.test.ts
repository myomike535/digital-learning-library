// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { compileLesson, extractQuiz, markMyanmar } from './lesson-compiler.ts';

const quiz = (json: string) => '\n```quiz\n' + json + '\n```\n';

describe('compileLesson', () => {
  it('turns sections into h2 headings with ids and a table of contents', async () => {
    const { lesson, errors } = await compileLesson('## ပထမ အပိုင်း\n\ntext\n\n## `SELECT` & WHERE\n\n### small\n');
    expect(errors).toEqual([]);
    expect(lesson.headings).toEqual([
      { id: 's-1', text: 'ပထမ အပိုင်း' },
      { id: 's-2', text: 'SELECT & WHERE' },
    ]);
    expect(lesson.html).toContain('<h2 id="s-2"><code>SELECT</code> &amp; WHERE</h2>');
    expect(lesson.html).toContain('<h3');
  });

  it('highlights code with shiki and adds a labelled copy button', async () => {
    const { lesson, errors } = await compileLesson('```sql\nSELECT * FROM dbo.LabCustomers;\n```\n');
    expect(errors).toEqual([]);
    expect(lesson.html).toContain('<figure class="code-block" lang="en" translate="no">');
    expect(lesson.html).toContain('<button type="button" class="copy-code" data-copy-code aria-label="Copy SQL code">Copy</button>');
    expect(lesson.html).toMatch(/<pre class="shiki [^"]*"[^>]*tabindex="0"/);
    expect(lesson.html).toContain('style="color:'); // token colours baked in at build time
  });

  it('requires a supported code language', async () => {
    expect((await compileLesson('```\nx\n```\n')).errors[0]).toMatch(/without a language/);
    expect((await compileLesson('```cobol\nx\n```\n')).errors[0]).toMatch(/"cobol" is not supported/);
    const plain = await compileLesson('```text\n<b>out</b>\n```\n');
    expect(plain.errors).toEqual([]);
    expect(plain.lesson.html).toContain('&lt;b&gt;out&lt;/b&gt;');
  });

  it('renders callouts with default or custom titles and keeps the body', async () => {
    const { lesson, errors } = await compileLesson('> [!TRY]\n> Run the **script**.\n\n> [!MISTAKE] Watch out\n> NULL is not a value.\n');
    expect(errors).toEqual([]);
    expect(lesson.html).toContain('<aside class="callout callout-try"><p class="callout-title">Try it</p><p>Run the <strong>script</strong>.</p>');
    expect(lesson.html).toContain('<p class="callout-title">Watch out</p><p>NULL is not a value.</p>');
    expect(lesson.html).not.toContain('[!');
    expect((await compileLesson('> [!HMM]\n> x\n')).errors[0]).toMatch(/\[!HMM\] is unknown/);
  });

  it('keeps plain blockquotes as blockquotes', async () => {
    const { lesson } = await compileLesson('> just a quote\n');
    expect(lesson.html).toContain('<blockquote>');
  });

  it('allows internal and allow-listed links, and rejects the rest', async () => {
    const ok = await compileLesson('[book](/books/sql-handbook) [gh](https://github.com/x/y) [top](#s-1)');
    expect(ok.errors).toEqual([]);
    expect(ok.lesson.html).toContain('<a href="/books/sql-handbook" data-internal>book</a>');
    expect(ok.lesson.html).toContain('<a href="https://github.com/x/y" target="_blank" rel="noopener noreferrer">gh<span class="sr-only"> (opens in new tab)</span></a>');
    expect(ok.lesson.html).toContain('<a href="#s-1">top</a>');

    for (const bad of ['http://github.com/x', 'https://evil.example.com', 'javascript:alert(1)', '//evil.example.com']) {
      const result = await compileLesson(`[x](${bad})`);
      expect(result.errors[0], bad).toMatch(/is not allowed/);
      expect(result.lesson.html, bad).not.toContain('<a ');
    }
  });

  it('escapes raw HTML and images, and reports them', async () => {
    const result = await compileLesson('<script>alert(1)</script>\n\n![x](/a.png)\n');
    expect(result.lesson.html).not.toContain('<script>');
    expect(result.lesson.html).not.toContain('<img');
    expect(result.errors.join('\n')).toMatch(/raw HTML is not allowed/);
    expect(result.errors.join('\n')).toMatch(/images are not supported/);
  });

  it('rejects "# " headings (the title comes from course.json)', async () => {
    expect((await compileLesson('# Title\n')).errors[0]).toMatch(/no "# " headings/);
  });

  it('wraps tables so they scroll on small screens', async () => {
    const { lesson } = await compileLesson('| a | b |\n|---|---|\n| 1 | 2 |\n');
    expect(lesson.html).toContain('<div class="table-scroll" role="region" aria-label="Table" tabindex="0"><table>');
    expect(lesson.html).toContain('</table></div>');
  });

  it('extracts the quiz and leaves it out of the HTML and reading time', async () => {
    const md = '## A\n\ntext' + quiz('[{"q":"Q?","options":["a","b"],"answer":1,"why":"because"}]');
    const { lesson, errors } = await compileLesson(md.replace(/\n/g, '\r\n')); // Windows line endings
    expect(errors).toEqual([]);
    expect(lesson.quiz).toEqual([{ q: 'Q?', options: ['a', 'b'], answer: 1, why: 'because' }]);
    expect(lesson.html).not.toContain('quiz');
    expect(lesson.minutes).toBe(1);
  });
});

describe('extractQuiz', () => {
  const run = (json: string) => {
    const errors: string[] = [];
    const result = extractQuiz(quiz(json), errors);
    return { ...result, errors };
  };

  it('defaults a missing "why" to null', () => {
    expect(run('[{"q":"Q","options":["a","b"],"answer":0}]').quiz[0]!.why).toBeNull();
  });

  it.each([
    ['not json', /not valid JSON/],
    ['[]', /non-empty JSON array/],
    ['[{"q":"Q","options":["a"],"answer":0}]', /needs 2–6 answer texts/],
    ['[{"q":"Q","options":["a","a"],"answer":0}]', /duplicates/],
    ['[{"q":"Q","options":["a","b"],"answer":2}]', /0-based index/],
    ['[{"q":"","options":["a","b"],"answer":0}]', /question text is required/],
    ['[{"q":"Q","options":["a","b"],"answer":0,"hint":"x"}]', /unknown field "hint"/],
  ])('reports %s', (json, message) => {
    const { errors, quiz: questions } = run(json);
    expect(errors.join('\n')).toMatch(message);
    expect(questions).toEqual([]);
  });

  it('allows only one quiz block', () => {
    const errors: string[] = [];
    const one = '[{"q":"Q","options":["a","b"],"answer":0}]';
    extractQuiz(quiz(one) + quiz(one), errors);
    expect(errors[0]).toMatch(/only one/);
  });
});

describe('markMyanmar', () => {
  it('marks Myanmar paragraphs, list items and cells, and leaves English alone', () => {
    const html = markMyanmar(
      '<p>English text with one word ဥပမာ.</p><p>Database ကို နားလည်ပြီး SQL ဖြင့် ရှာဖွေပါ။</p>' +
        '<li>Row နဲ့ Column တွေ ပါပါတယ်</li><li>Row and Column နဲ့</li><td>Yangon</td>',
    );
    expect(html).toBe(
      '<p>English text with one word ဥပမာ.</p><p lang="my">Database ကို နားလည်ပြီး SQL ဖြင့် ရှာဖွေပါ။</p>' +
        '<li lang="my">Row နဲ့ Column တွေ ပါပါတယ်</li><li>Row and Column နဲ့</li><td>Yangon</td>',
    );
  });

  it('is applied by compileLesson', async () => {
    const { lesson } = await compileLesson('English first.\n\nမြန်မာ စာပိုဒ်ပါ။\n');
    expect(lesson.html).toContain('<p>English first.</p>');
    expect(lesson.html).toContain('<p lang="my">မြန်မာ စာပိုဒ်ပါ။</p>');
  });
});
