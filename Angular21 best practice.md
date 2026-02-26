# Angular Practice Notes 

This section documents the Angular concepts currently implemented in this project, plus examples you can reuse.

## Table of Contents

- [What the app currently does](#what-the-app-currently-does)
- [Parent-child communication](#parent-child-communication)
- [Template control flow you practiced](#template-control-flow-you-practiced)
- [ng-container use and example](#ng-container-use-and-example)
- [ng-template examples and when to use it](#ng-template-examples-and-when-to-use-it)
- [Parent-child interaction with ng-template, ngTemplateOutlet, and context](#parent-child-interaction-with-ng-template-ngtemplateoutlet-and-context)
- [ng-content (content projection)](#ng-content-content-projection)
- [ContentChild / ContentChildren usage and scope](#contentchild--contentchildren-usage-and-scope)
- [ContentChildren (multiple projected matches)](#contentchildren-multiple-projected-matches)
- [ViewChild and different declaration styles](#viewchild-and-different-declaration-styles)
- [ngAfterViewInit and ViewChild](#ngafterviewinit-and-viewchild)
- [Why you should not update/reassign ViewChild itself](#why-you-should-not-updatereassign-viewchild-itself)
- [When ViewChild can be used and what it can return](#when-viewchild-can-be-used-and-what-it-can-return)
- [Scope of ViewChild and ViewChildren](#scope-of-viewchild-and-viewchildren)
- [ViewChildren (multiple child matches)](#viewchildren-multiple-child-matches)

## What the app currently does

1. Renders a top menu and one `course-card` in `AppComponent`.
2. Passes `courses[0]` and an `index` from parent to child.
3. Emits an event from the child when `View Course` is clicked.
4. Handles that event in the parent and logs both the selected course and a `@ViewChild` reference.

## Parent-child communication

### `@Input()` (child receives data)

Use `@Input` in the child to receive values from the parent.

```ts
@Input({ required: true }) course!: Course;
@Input({ required: true }) index = 0;
```

```html
<course-card [course]="courses[0]" [index]="1" />
```

### `@Output()` (child sends events)

Use `@Output` to emit data back to the parent.

```ts
@Output('courseSelected')
courseEmitter = new EventEmitter<Course>();

onCourseViewed() {
  this.courseEmitter.emit(this.course);
}
```

```html
<course-card (courseSelected)="onCourseSelected($event)" />
```

## Template control flow you practiced

These examples are valid and can be enabled in your template when needed.

### `@for` with `@empty`

```html
@for (course of courses; track course.id; let index = $index) {
  <course-card [course]="course" [index]="index" />
}
@empty {
  <h1>No courses available</h1>
}
```

Use `track course.id` to avoid unnecessary DOM re-renders.

### `@if` / `@else`

```html
@if (course.iconUrl) {
  <img [src]="course.iconUrl" alt="Angular Logo" width="300" />
}
@else {
  <h1>No image available</h1>
}
```

### `@switch` / `@case` / `@default`

```html
@switch (course.category) {
  @case ('BEGINNER') { <div class="category">BEGINNER</div> }
  @case ('INTERMEDIATE') { <div class="category">INTERMEDIATE</div> }
  @case ('ADVANCED') { <div class="category">ADVANCED</div> }
  @default { <div class="category">UNKNOWN</div> }
}
```

## `ng-container` use and example

`ng-container` groups template content without creating an extra DOM element.

```html
<ng-container>
  <div class="course-category">...</div>
  <button (click)="onCourseViewed()">View Course</button>
</ng-container>
```

When to use it:
- You need structural grouping but do not want an extra wrapper `<div>`.
- You want cleaner markup while combining conditionals/switch blocks.

## `ng-template` examples and when to use it

`ng-template` defines template content that Angular does not render immediately.

### 1) Fallback with `*ngIf ... else`

```html
<ng-template #blankImage>
  <p class="warn">No image available</p>
  <img src="/assets/empty-image.png" alt="No image available" width="300" />
</ng-template>

<ng-container *ngIf="course.iconUrl; else blankImage">
  <course-image [src]="course.iconUrl"></course-image>
</ng-container>
```

### 2) Reusable template with `ngTemplateOutlet`

```html
<ng-template #titleTpl let-title>
  <h3>{{ title }}</h3>
</ng-template>

<ng-container
  [ngTemplateOutlet]="titleTpl"
  [ngTemplateOutletContext]="{ $implicit: course.description }">
</ng-container>
```

When to use `ng-template`:
- For deferred content (render only when condition matches).
- For fallback UI (`else` blocks).
- For reusable template fragments with different context data.
- For dynamic rendering with `ViewContainerRef` / portal-style patterns.

## Parent-child interaction with `ng-template`, `ngTemplateOutlet`, and `context`

This pattern is useful when the parent controls the UI fragment, and the child controls when/how it is rendered.

### Parent component (passes template + values)

```html
<ng-template #blankImage let-description let-category="category">
  <p class="warn">No image for: {{ description }}</p>
  <small>Category: {{ category }}</small>
  <img src="/assets/empty-image.png" alt="No image available" width="300" />
</ng-template>

<course-card
  [course]="course"
  [noImageTpl]="blankImage"
  [fallbackText]="course.description">
</course-card>
```

### Child component (receives as `@Input`)

```ts
@Input({ required: true }) course!: Course;
@Input() noImageTpl?: TemplateRef<{ $implicit: string; category: string }>;
@Input() fallbackText = 'No image available';
```

### Child template (renders with `ngTemplateOutlet` + context)

```html
<ng-container *ngIf="course.iconUrl; else noImageSlot">
  <course-image [src]="course.iconUrl"></course-image>
</ng-container>

<ng-template #noImageSlot>
  <ng-container
    *ngTemplateOutlet="
      noImageTpl;
      context: { $implicit: fallbackText, category: course.category }
    ">
  </ng-container>
</ng-template>
```

Why `context`:
- `$implicit` maps to `let-description` in the parent template.
- Named keys map to `let-category="category"` style bindings.

When to use this parent-child pattern:
- You want reusable child logic with customizable parent UI.
- You want one child component used in multiple screens with different empty/fallback templates.
- You want to avoid hardcoding presentation inside the child.

## `ng-content` (content projection)

`ng-content` lets a parent pass markup into a child component template.

Single-slot projection:

Child template:

```html
<div class="card-shell">
  <ng-content></ng-content>
</div>
```

Parent usage:

```html
<app-card-shell>
  <h3>Projected title</h3>
  <p>Projected body text</p>
</app-card-shell>
```

What can be projected:
- Plain HTML (`div`, `p`, `button`, etc.)
- Text nodes
- Angular components/directives
- Elements with bindings/events (`[value]`, `(click)`, etc.)

### Projection based on selectors (`select`)

You can decide where content goes based on CSS selectors in each slot.

Common selector types:
- Element selectors (`card-title`)
- Class selectors (`.actions`)
- Attribute selectors (`[card-actions]`)

Multi-slot projection example:

Child template:

```html
<article class="course-shell">
  <header><ng-content select="card-title"></ng-content></header>
  <section><ng-content></ng-content></section>
  <footer><ng-content select="[card-actions]"></ng-content></footer>
</article>
```

Parent usage:

```html
<app-course-shell>
  <card-title>Angular Basics</card-title>
  <p>Main projected content</p>
  <div card-actions>
    <button>Start</button>
  </div>
</app-course-shell>
```

Important:
- Yes, multi-slot projection is fully supported.
- If an element matches multiple slots, Angular uses the first matching `ng-content` in template order.
- Keep one plain `<ng-content></ng-content>` as a fallback slot for unmatched content.

## `@ContentChild` / `@ContentChildren` usage and scope

Use content queries when a component needs to read projected content coming from its parent (content placed inside the component tags).

Example usage with `@ContentChild`:

Child template:

```html
<article class="course-card">
  <header><ng-content select="[card-title]"></ng-content></header>
  <section><ng-content></ng-content></section>
</article>
```

Parent usage:

```html
<course-card>
  <h3 #projectedTitle card-title>Angular Fundamentals</h3>
  <p>Projected description text</p>
</course-card>
```

Child component:

```ts
export class CourseCardComponent implements AfterContentInit {
  @ContentChild('projectedTitle', { read: ElementRef })
  projectedTitle?: ElementRef<HTMLElement>;

  ngAfterContentInit(): void {
    console.log(this.projectedTitle?.nativeElement.textContent);
  }
}
```

If you need all projected matches, use `@ContentChildren`:

```ts
@ContentChildren('projectedTitle', { read: ElementRef })
projectedTitles!: QueryList<ElementRef<HTMLElement>>;
```

Decorator options you can pass:

| Decorator | Options | What they do |
| --- | --- | --- |
| `@ContentChild(selector, opts)` | `descendants`, `read`, `static` | `descendants`: include nested projected nodes (`true` by default). `read`: return another token (`ElementRef`, `TemplateRef`, `ViewContainerRef`, directive/component type, provider). `static`: resolve once before change detection (`true`) or resolve dynamically (`false`, default). |
| `@ContentChildren(selector, opts)` | `descendants`, `read`, `emitDistinctChangesOnly` | `descendants`: include nested projected nodes. `read`: return another token. `emitDistinctChangesOnly`: controls `QueryList.changes` emissions (deprecated and will be effectively `true`). |

Selector values supported by `@ContentChild` and `@ContentChildren`:
- Component or directive class (for example `CourseImageComponent`)
- Template reference variable string (for example `'projectedTitle'`)
- Provider token/class/string token
- `TemplateRef`

Scope of content queries:

| Query | Scope | Out of scope | Return type |
| --- | --- | --- | --- |
| `@ContentChild(...)` | First matching projected node inserted into this component's `ng-content` slots | Elements in this component's own template/view (use `@ViewChild`), parent view nodes that are not projected, sibling component views | Single instance (`T`, `ElementRef`, etc.) |
| `@ContentChildren(...)` | All matching projected nodes inserted into this component's `ng-content` slots | Elements in this component's own template/view (use `@ViewChildren`), parent view nodes that are not projected, sibling component views | `QueryList<T>` |

Lifecycle timing:
- `@ContentChild`/`@ContentChildren` are reliable in `ngAfterContentInit`.
- They can update later if projected content changes; use `changes` on `@ContentChildren` to react.
- `@ContentChild(..., { static: true })` can be read earlier (for example in `ngOnInit`), but it will not update for later structural changes.

## `@ContentChildren` (multiple projected matches)

Use `@ContentChildren` when you need all projected matches instead of only the first one.

Example:

```ts
export class CourseCardComponent implements AfterContentInit {
  @ContentChildren('projectedTitle', { read: ElementRef })
  projectedTitles!: QueryList<ElementRef<HTMLElement>>;

  ngAfterContentInit(): void {
    console.log(this.projectedTitles.toArray());

    this.projectedTitles.changes.subscribe((list: QueryList<ElementRef<HTMLElement>>) => {
      console.log('Updated projected titles:', list.toArray());
    });
  }
}
```

Common `QueryList` properties:
- `first`
- `last`
- `toArray()`
- `changes`

Scope:
- In scope: content projected into this component's `ng-content` slots.
- Out of scope: this component's own view/template and non-projected nodes in parent/sibling views.

## `@ViewChild` and different declaration styles

`@ViewChild` lets the parent access a child component, directive, or native element from the view.

### 1) By component type

```ts
@ViewChild(CourseCardComponent)
card!: CourseCardComponent;
```

### 2) By template reference variable (your current approach)

Template:

```html
<course-card #cardRef [course]="courses[0]" [index]="1" />
```

Component:

```ts
@ViewChild('cardRef')
card!: CourseCardComponent;
```

### 3) Optional query

```ts
@ViewChild('cardRef')
card?: CourseCardComponent;
```

Use this when the child might not always exist.

### 4) Setter query

```ts
private _card?: CourseCardComponent;

@ViewChild('cardRef')
set card(value: CourseCardComponent | undefined) {
  this._card = value;
}
```

Use this when you want to react immediately when Angular resolves/updates the query.

### 5) Reading a different token (`ElementRef`, directive, etc.)

```ts
@ViewChild('cardRef', { read: ElementRef, static: true })
cardElement!: ElementRef;
```

Useful options:
- `read`: reads another token from the same element (`ElementRef`, directive type, etc.).
- `static`:
  - `true`: available in `ngOnInit`.
  - `false` (default): available in `ngAfterViewInit`.

### `read` option: types and usage (`@ViewChild` and `@ViewChildren`)

You can use `{ read: ... }` with both `@ViewChild` and `@ViewChildren` to control what Angular returns.

`@ViewChild` examples:

```ts
@ViewChild('cardRef', { read: ElementRef })
cardEl!: ElementRef;

@ViewChild('tplRef', { read: TemplateRef })
tpl!: TemplateRef<unknown>;

@ViewChild('hostRef', { read: ViewContainerRef })
vcRef!: ViewContainerRef;
```

`@ViewChildren` examples:

```ts
@ViewChildren('cardRef', { read: ElementRef })
cardElements!: QueryList<ElementRef>;

@ViewChildren(CourseCardComponent, { read: ElementRef })
cardHostElements!: QueryList<ElementRef>;
```

Common `read` targets and when to use them:
- `ElementRef`: access the native DOM element (focus, measure, scroll, dimensions).
- `TemplateRef`: reference an `<ng-template>` for dynamic rendering.
- `ViewContainerRef`: create/insert views dynamically.
- Directive/Component type: interact with directive/component instance API.

## `ngAfterViewInit` and `@ViewChild`

Why `@ViewChild` is visible in `ngAfterViewInit`:
- Angular resolves view queries after the component view is created.
- With the default `static: false`, the query is ready in `ngAfterViewInit`, not in the constructor.

Example:

```ts
export class AppComponent implements AfterViewInit {
  @ViewChild('cardRef') card!: CourseCardComponent;

  ngAfterViewInit(): void {
    console.log(this.card); // child component instance is available here
  }
}
```

If you set `static: true`, and the target is always present in the template, you can also access it in `ngOnInit`.

## Why you should not update/reassign `@ViewChild` itself

- The `@ViewChild` property is managed by Angular's query system.
- Reassigning it manually (`this.card = ...`) does not change template wiring and can be overwritten by Angular.
- Use it as a reference: read values, call child methods, or access native element APIs.

Also note:
- If you synchronously change template-bound values in `ngAfterViewInit`, Angular can throw `ExpressionChangedAfterItHasBeenCheckedError`.
- If a change is needed, schedule it for the next tick (for example with `setTimeout`/`queueMicrotask`) or trigger a controlled change detection pass.

## When `@ViewChild` can be used and what it can return

Use `@ViewChild` when parent logic needs direct access to a child in the same view.

Common use cases:
- Call a public method on a child component.
- Read a child component/directive property.
- Focus or measure an element through `ElementRef`.
- Read a `TemplateRef` for dynamic rendering.

What you can query:
- Component instance
- Directive instance
- `ElementRef`
- `TemplateRef`
- `ViewContainerRef`

Important:
- `@ViewChild` returns the first match only.
- If you need all matches, use `@ViewChildren` (for example if multiple elements share `#cardRef`).

### Scope of `@ViewChild` and `@ViewChildren`

Both are **view queries**, so their scope is the current component view only.

| Query | Scope | Out of scope | Return type |
| --- | --- | --- | --- |
| `@ViewChild(...)` | First matching child in the current template/view | Parent components, sibling components, projected content from another component, and arbitrary DOM outside the component view | Single instance (`T`, `ElementRef`, etc.) |
| `@ViewChildren(...)` | All matching children in the current template/view | Parent components, sibling components, projected content from another component, and arbitrary DOM outside the component view | `QueryList<T>` |

Practical rule:
- Use `@ViewChild` for one target.
- Use `@ViewChildren` when multiple matches are expected.
- If you need projected content instead of view content, use `@ContentChild` / `@ContentChildren`.

## `@ViewChildren` (multiple child matches)

Use `@ViewChildren` when you need all matching children, not just the first one.

Example (your current pattern):

```ts
@ViewChildren(CourseCardComponent)
courseCards!: QueryList<CourseCardComponent>;

ngAfterViewInit(): void {
  console.log(this.courseCards.toArray());
}
```

What it gives you:
- A `QueryList<T>` with all matching children.
- Live updates when children are added/removed by template changes.

Useful `QueryList` operations:
- `toArray()` for normal array operations.
- `first` / `last` for quick access.
- `changes` observable to react when the list updates.

Example with `changes`:

```ts
ngAfterViewInit(): void {
  this.courseCards.changes.subscribe((list: QueryList<CourseCardComponent>) => {
    console.log('Updated cards:', list.toArray());
  });
}
```

`@ViewChildren` timing:
- Available in `ngAfterViewInit` (same timing idea as `@ViewChild` with `static: false`).

Function-style alternative (Angular signal query API):

```ts
// Correct: class field initializer
courseCards = viewChildren(CourseCardComponent);
```

Important:
- Do not use decorator syntax with the function API (`@viewChildren(...)` is invalid and causes NG8110).
