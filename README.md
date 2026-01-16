# Policy Safe Post Types

## Compile-Time Verification System for Social Media Posts

A TypeScript system that verifies whether text posts violate social media platform community guidelines **at compile time** using advanced type system features.

![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20+-green?logo=node.js)

---

## 🎯 Assessment Question

> Build a compile-time verification system that verifies whether a text post violates a social platform's community guidelines. List the ways you may extend TypeScript's type system. How would you verify a user submitted post with this system?

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run the demo (shows compile-time types in action)
npm run demo

# Start the web server
npm run dev

# Open http://localhost:3000 in your browser
```

---

## 🔧 10 Ways to Extend TypeScript's Type System

This project demonstrates **10 different techniques** for extending TypeScript's type system:

### 1. Branded/Nominal Types
Create distinct types for validated vs unvalidated content using phantom properties:

```typescript
type Brand<T, B> = T & { [__brand]: B };
type SafePost<Platform> = Brand<string, `SafePost_${Platform}`>;

// Now TwitterSafe and InstagramSafe are distinct types!
type TwitterSafe = SafePost<'Twitter'>;
type InstagramSafe = SafePost<'Instagram'>;
```

### 2. Template Literal Types
Parse and validate string patterns at the type level:

```typescript
type Contains<S extends string, Sub extends string> = 
  S extends `${string}${Sub}${string}` ? true : false;

// Evaluated at compile time!
type Test = Contains<'Hello World', 'World'>; // true
```

### 3. Conditional Types
Implement branching logic for type-level validation:

```typescript
type VerifyPost<Content, Forbidden> = 
  Contains<Content, Forbidden> extends true
    ? Violation<`Forbidden content: ${Forbidden}`>
    : SafePost;
```

### 4. Recursive Types
Deep pattern matching through recursion:

```typescript
type StringLength<S extends string, C extends any[] = []> = 
  S extends `${string}${infer Rest}`
    ? StringLength<Rest, [...C, any]>
    : C['length'];

type Len = StringLength<'Hello'>; // 5
```

### 5. Mapped Types
Transform policy definitions into validators:

```typescript
type PolicyValidator<P extends PolicyDefinition> = {
  [K in keyof P]: P[K] extends number 
    ? (value: number) => boolean 
    : (content: string) => boolean;
};
```

### 6. Type Guards
Bridge runtime validation with compile-time types:

```typescript
function isTwitterSafe(content: string): content is TwitterSafe {
  return PolicyValidator.validate(content, TwitterPolicy);
}

// After the guard, TypeScript knows content is TwitterSafe
if (isTwitterSafe(userInput)) {
  publishToTwitter(userInput); // Type-safe!
}
```

### 7. Const Assertions
Preserve literal types for precise type inference:

```typescript
const TwitterPolicy = {
  maxLength: 280,
  forbiddenPatterns: ['hate', 'spam', 'scam'] as const
} as const satisfies PolicyDefinition;

// ForbiddenWords is 'hate' | 'spam' | 'scam', not string[]
type ForbiddenWords = typeof TwitterPolicy['forbiddenPatterns'][number];
```

### 8. Infer Keyword
Extract types from complex structures:

```typescript
type ExtractPlatform<T> = T extends SafePost<infer P> ? P : never;

type Platform = ExtractPlatform<TwitterSafe>; // 'Twitter'
```

### 9. Never Type
Represent impossible states (definite violations):

```typescript
type Assert<Condition extends boolean, ErrorMsg extends string> = 
  Condition extends true ? true : never;

// Compile error if assertion fails
type MustBeTrue = Assert<true, 'This should be true'>; // true
type WillFail = Assert<false, 'This fails'>;           // never
```

### 10. Intersection & Union Types
Combine platform constraints:

```typescript
// Must satisfy ALL platforms
type CrossPlatformSafe = TwitterSafe & InstagramSafe & LinkedInSafe;

// Satisfies ANY platform
type AnyPlatformSafe = TwitterSafe | InstagramSafe | TikTokSafe;
```

---

## 🔍 How to Verify User-Submitted Posts

Since user input is only known at runtime, we use a **hybrid approach**:

### 1. Type Guards for Validation

```typescript
function validatePost(content: string): ValidationResult<TwitterSafe> {
  const result = PolicyValidator.validate(content, TwitterPolicy);
  
  if (result.valid) {
    return {
      success: true,
      safePost: content as TwitterSafe, // Now safely branded
      warnings: result.warnings
    };
  }
  
  return {
    success: false,
    errors: result.errors
  };
}
```

### 2. Type-Safe Publishing

```typescript
// This function ONLY accepts verified safe posts
function publishToTwitter(post: TwitterSafe): Promise<void> {
  // TypeScript guarantees post is validated!
  return twitterApi.post(post);
}

// Usage
const result = validatePost(userInput);
if (result.success) {
  await publishToTwitter(result.safePost); // ✅ Type-safe
} else {
  showErrors(result.errors);
}
```

### 3. Assertion Functions

```typescript
function assertTwitterSafe(content: string): asserts content is TwitterSafe {
  const result = validatePost(content);
  if (!result.success) {
    throw new PolicyViolationError(result.errors);
  }
}

// After assertion, TypeScript knows it's safe
assertTwitterSafe(userInput);
publishToTwitter(userInput); // ✅ Type-safe
```

---

## 🏗️ Architecture

```
src/
├── types/
│   ├── core.ts       # Core type system (branded types, template literals)
│   └── policies.ts   # Platform-specific policy types
├── validators/
│   └── runtime.ts    # Runtime validators with type guards
├── api/
│   ├── routes.ts     # Express API routes
│   └── policyStore.ts # In-memory policy storage
├── server.ts         # Express server
└── demo.ts           # Interactive demo

public/
├── index.html        # Frontend UI
├── styles.css        # Styles
└── app.js           # Frontend logic
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/verify` | Verify a post against platform guidelines |
| `GET` | `/api/policies` | List all policies |
| `POST` | `/api/policies` | Create a custom policy |
| `GET` | `/api/platforms` | List platform constraints |
| `POST` | `/api/verify/batch` | Verify multiple posts |

### Example: Verify a Post

```bash
curl -X POST http://localhost:3000/api/verify \
  -H "Content-Type: application/json" \
  -d '{"content": "Hello world!", "platform": "twitter"}'
```

Response:
```json
{
  "success": true,
  "data": {
    "content": "Hello world!",
    "platform": "twitter",
    "valid": true,
    "errors": [],
    "warnings": [],
    "stats": {
      "length": 12,
      "wordCount": 2,
      "hashtagCount": 0,
      "mentionCount": 0,
      "urlCount": 0
    }
  }
}
```

---

## 🎨 Web Interface

The project includes a beautiful web interface for:

- **Post Verification**: Test posts against multiple platforms
- **Policy Management**: Create custom content policies
- **Type System Docs**: Interactive documentation of all type techniques

---

## 🧪 Type-Level Testing

Hover over types in your IDE to see compile-time verification:

```typescript
// ✅ Safe - evaluates to SafePost<'Twitter'>
type Safe = VerifyTwitterPost<'Hello world!'>;

// ❌ Violation - evaluates to Violation<'Post contains forbidden word: "hate"'>
type Unsafe = VerifyTwitterPost<'This contains hate speech'>;
```

---

## 📝 Supported Platforms

| Platform | Max Length | Max Hashtags | Max Mentions |
|----------|------------|--------------|--------------|
| Twitter/X | 280 | 30 | 50 |
| Instagram | 2,200 | 30 | 20 |
| LinkedIn | 3,000 | 30 | - |
| TikTok | 2,200 | 100 | - |

---

## 🔐 Policy Violations Detected

- Forbidden content patterns (hate, violence, harassment, etc.)
- Length limits exceeded
- Too many hashtags/mentions/URLs
- Platform-specific restrictions

---

## 📚 Key Concepts

### Compile-Time vs Runtime

| Aspect | Compile-Time | Runtime |
|--------|--------------|---------|
| When | During TypeScript compilation | During code execution |
| Input | String literals in code | User input, API data |
| Method | Template literal types | Validation functions |
| Output | Type errors | ValidationResult objects |

### Type Safety Flow

```
User Input → Runtime Validator → Type Guard → Branded Type → Safe Function
     ↓              ↓                ↓              ↓              ↓
  string      ValidationResult   type narrowing   TwitterSafe   publishToTwitter()
```

---

## 🎓 Learning Resources

- [TypeScript Template Literal Types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)
- [TypeScript Conditional Types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
- [Branded Types Pattern](https://egghead.io/blog/using-branded-types-in-typescript)

---

## 📄 License

MIT - Your code, your rights!

---

Built with ❤️ and TypeScript's amazing type system
